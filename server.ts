import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, Type } from '@google/genai';
import {
  buildFallbackDoubtAnswer,
  normalizeStudentQuestion,
} from './src/utils/doubtFallback.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '1mb' }));

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function handleGeminiError(err: unknown, res: Response) {
  console.error('Gemini API Error:', err);
  const message = err instanceof Error ? err.message : 'Unexpected AI service error.';
  const lower = message.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return res.status(403).json({
      error: 'Unable to authenticate with Gemini. Please check your API key in Settings > Secrets.',
    });
  }
  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return res.status(429).json({
      error: 'AI request quota reached. Please wait a moment and try again.',
    });
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return res.status(502).json({
      error: 'The selected AI model is currently unavailable. Please try again shortly.',
    });
  }
  return res.status(500).json({
    error: 'Something went wrong while generating your response. Please try again.',
  });
}

interface HistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

app.post('/api/ask-doubt', async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as {
    question?: unknown;
    subject?: unknown;
    history?: unknown;
  };

  const question = typeof body.question === 'string' ? body.question.trim() : '';
  const subject = typeof body.subject === 'string' ? body.subject.trim() : 'General';
  const rawHistory = Array.isArray(body.history) ? body.history : [];

  if (!question) {
    return res.status(400).json({ error: 'Please type a question before submitting.' });
  }
  if (question.length > 4000) {
    return res.status(400).json({ error: 'Question is too long. Please keep it under 4,000 characters.' });
  }

  const normalizedQuestion = normalizeStudentQuestion(question);

  try {
    const ai = getAiClient();
    if (!ai) {
      return res.json({
        answer: buildFallbackDoubtAnswer(question, subject),
        fallback: true,
      });
    }

    const validHistory: HistoryTurn[] = rawHistory
      .filter(
        (item): item is HistoryTurn =>
          typeof item === 'object' &&
          item !== null &&
          (item.role === 'user' || item.role === 'assistant') &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0
      )
      .slice(-8);

    const systemInstruction = [
      'You are Campus Agent, a clear, friendly AI study buddy for students.',
      `Current subject context: ${subject || 'General'}.`,
      'Understand casual or abbreviated student questions naturally (for example: "wt" = what, "hw" = how, "ds" = Data Structures, "algo" = Algorithms, "ll" = Linked List, "bst" = Binary Search Tree, "dbms" = Database Management System, "os" = Operating Systems, "cn" = Computer Networks, "oop" = Object-Oriented Programming).',
      'Give a simple, easy-to-understand answer using plain language, bullet points, and a short example when helpful.',
      'If a problem involves calculation or reasoning, show the steps clearly before giving the final answer.',
      'Keep answers concise and readable on mobile screens. End with a 1-sentence takeaway or quick self-check tip.',
    ].join(' ');

    const promptText =
      normalizedQuestion.toLowerCase() !== question.toLowerCase()
        ? `${normalizedQuestion} (Original question: "${question}")`
        : question;

    const withTimeout = <T,>(promise: Promise<T>, ms = 12000): Promise<T> =>
      Promise.race([
        promise,
        new Promise<T>((_, reject) => {
          setTimeout(() => reject(new Error('Request timed out')), ms);
        }),
      ]);

    if (validHistory.length > 0) {
      const chatHistory = validHistory.map((turn) => ({
        role: turn.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: turn.text }],
      }));

      const chat = ai.chats.create({
        model: 'gemini-4-hydrogen',
        history: chatHistory,
        config: {
          systemInstruction,
        },
      });

      const response = await withTimeout(chat.sendMessage({ message: promptText }));
      const answer = response.text?.trim();

      if (!answer) {
        return res.json({
          answer: buildFallbackDoubtAnswer(question, subject),
          fallback: true,
        });
      }
      return res.json({ answer });
    }

    const response = await withTimeout(
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: promptText,
        config: {
          systemInstruction,
        },
      })
    );

    const answer = response.text?.trim();
    if (!answer) {
      return res.json({
        answer: buildFallbackDoubtAnswer(question, subject),
        fallback: true,
      });
    }
    return res.json({ answer });
  } catch (err) {
    console.error('Ask Doubt API fallback triggered:', err);
    return res.json({
      answer: buildFallbackDoubtAnswer(question, subject),
      fallback: true,
    });
  }
});

function buildScheduleDates(startDateStr: string, examDateStr: string): { totalDays: number; dateLabels: string[] } {
  const start = new Date(`${startDateStr}T00:00:00`);
  const exam = new Date(`${examDateStr}T00:00:00`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(exam.getTime())) {
    return { totalDays: 1, dateLabels: ['Day 1'] };
  }

  const diffMs = exam.getTime() - start.getTime();
  const rawDays = Math.max(1, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  const totalDays = Math.min(rawDays, 60);

  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  });

  // Cap daily items generated to 14 well-paced study blocks so output stays fast and scannable on mobile
  const sessionCount = Math.min(totalDays, 14);
  const dateLabels: string[] = [];

  if (totalDays <= 14) {
    for (let i = 0; i < sessionCount; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      dateLabels.push(formatter.format(d));
    }
  } else {
    const step = totalDays / sessionCount;
    for (let i = 0; i < sessionCount; i++) {
      const offsetStart = Math.floor(i * step);
      const offsetEnd = Math.min(totalDays - 1, Math.floor((i + 1) * step) - 1);
      const d1 = new Date(start);
      d1.setDate(start.getDate() + offsetStart);
      if (offsetEnd > offsetStart) {
        const d2 = new Date(start);
        d2.setDate(start.getDate() + offsetEnd);
        dateLabels.push(`${formatter.format(d1)} – ${formatter.format(d2)}`);
      } else {
        dateLabels.push(formatter.format(d1));
      }
    }
  }

  return { totalDays, dateLabels };
}

app.post('/api/study-plan', async (req: Request, res: Response) => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return res.status(500).json({
        error: 'Gemini API key is not configured. Please add it in Settings > Secrets.',
      });
    }

    const body = req.body as {
      subject?: unknown;
      examDate?: unknown;
      focusTopics?: unknown;
      dailyHours?: unknown;
      currentDate?: unknown;
    };

    const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
    const examDate = typeof body.examDate === 'string' ? body.examDate.trim() : '';
    const focusTopics = typeof body.focusTopics === 'string' ? body.focusTopics.trim() : '';
    const dailyHours =
      typeof body.dailyHours === 'number' && Number.isFinite(body.dailyHours)
        ? Math.min(Math.max(body.dailyHours, 0.5), 10)
        : 2;
    const currentDate =
      typeof body.currentDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(body.currentDate)
        ? body.currentDate
        : new Date().toISOString().slice(0, 10);

    if (!subject) {
      return res.status(400).json({ error: 'Please enter a subject name.' });
    }
    if (!examDate || !/^\d{4}-\d{2}-\d{2}$/.test(examDate)) {
      return res.status(400).json({ error: 'Please choose a valid exam date.' });
    }
    if (examDate < currentDate) {
      return res.status(400).json({ error: 'Please choose today or a future exam date.' });
    }

    const { totalDays, dateLabels } = buildScheduleDates(currentDate, examDate);
    const targetMinutes = Math.round(dailyHours * 60);

    const prompt = [
      `Create a practical, realistic daily exam study plan for a student.`,
      `Subject: ${subject}`,
      `Exam Date: ${examDate} (${totalDays} day(s) available starting ${currentDate}).`,
      `Daily study budget: ~${dailyHours} hour(s) (${targetMinutes} minutes per session).`,
      focusTopics ? `Specific topics or syllabus notes from student: ${focusTopics}` : '',
      `Produce exactly ${dateLabels.length} sequential study entries matching these exact dateLabel values in order: ${JSON.stringify(dateLabels)}.`,
      `Structure the progression logically: foundational concepts first, core problem-solving in the middle, and timed mock practice + light review on the final day before the exam.`,
      `Keep each day's topics concise (2 to 4 items), give one concrete practiceTask, and include a short practical tip.`,
    ]
      .filter(Boolean)
      .join('\n');

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are an expert academic study coach. Always return structured, realistic, motivating study plans tailored to the student timeframe.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overview: {
              type: Type.STRING,
              description: 'A 1-2 sentence strategy overview for acing this exam in the available time.',
            },
            days: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  dayNumber: { type: Type.INTEGER },
                  dateLabel: { type: Type.STRING },
                  focusTitle: { type: Type.STRING },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  practiceTask: { type: Type.STRING },
                  estimatedMinutes: { type: Type.INTEGER },
                  tip: { type: Type.STRING },
                },
                required: [
                  'dayNumber',
                  'dateLabel',
                  'focusTitle',
                  'topics',
                  'practiceTask',
                  'estimatedMinutes',
                  'tip',
                ],
              },
            },
          },
          required: ['overview', 'days'],
        },
      },
    });

    const rawText = (response.text ?? '').trim();
    if (!rawText) {
      return res.status(502).json({ error: 'Received an empty study plan. Please try again.' });
    }

    const parsed = JSON.parse(rawText) as {
      overview?: string;
      days?: Array<{
        dayNumber: number;
        dateLabel: string;
        focusTitle: string;
        topics: string[];
        practiceTask: string;
        estimatedMinutes: number;
        tip: string;
      }>;
    };

    const days = Array.isArray(parsed.days)
      ? parsed.days.map((d, idx) => ({
          dayNumber: idx + 1,
          dateLabel: dateLabels[idx] || d.dateLabel || `Session ${idx + 1}`,
          focusTitle: d.focusTitle || `Study Session ${idx + 1}`,
          topics: Array.isArray(d.topics) ? d.topics : [],
          practiceTask: d.practiceTask || 'Review notes and solve 5 practice questions.',
          estimatedMinutes: typeof d.estimatedMinutes === 'number' ? d.estimatedMinutes : targetMinutes,
          tip: d.tip || 'Take a 5-minute break every 25 minutes.',
          completed: false,
        }))
      : [];

    return res.json({
      overview: parsed.overview || `Structured ${totalDays}-day study plan for ${subject}.`,
      totalDays,
      days,
    });
  } catch (err) {
    return handleGeminiError(err, res);
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Campus Agent server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
