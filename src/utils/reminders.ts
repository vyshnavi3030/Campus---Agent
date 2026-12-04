import type { DeadlineReminder } from '../types';

export function playReminderChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [523.25, 659.25]; // C5 -> E5 gentle two-note chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.38);
    });
  } catch {
    // Ignore audio context restrictions if user hasn't interacted yet
  }
}

export function getDeadlineStatus(reminder: DeadlineReminder, nowMs: number) {
  if (reminder.completed) {
    return {
      state: 'completed' as const,
      label: 'Completed',
      countdownText: 'Done',
    };
  }

  const dueMs = new Date(reminder.dueAt).getTime();
  const diffMs = dueMs - nowMs;

  if (diffMs <= 0) {
    const overdueMins = Math.abs(Math.floor(diffMs / 60000));
    if (overdueMins < 60) {
      return {
        state: 'overdue' as const,
        label: 'Overdue',
        countdownText: `${Math.max(1, overdueMins)}m overdue`,
      };
    }
    const overdueHours = Math.floor(overdueMins / 60);
    if (overdueHours < 24) {
      return {
        state: 'overdue' as const,
        label: 'Overdue',
        countdownText: `${overdueHours}h overdue`,
      };
    }
    const overdueDays = Math.floor(overdueHours / 24);
    return {
      state: 'overdue' as const,
      label: 'Overdue',
      countdownText: `${overdueDays}d overdue`,
    };
  }

  const mins = Math.floor(diffMs / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);

  let countdownText = '';
  if (mins < 60) {
    countdownText = `In ${Math.max(1, mins)}m`;
  } else if (hours < 24) {
    const remMins = mins % 60;
    countdownText = remMins > 0 ? `In ${hours}h ${remMins}m` : `In ${hours}h`;
  } else {
    const remHours = hours % 24;
    countdownText = remHours > 0 ? `In ${days}d ${remHours}h` : `In ${days}d`;
  }

  if (hours < 24) {
    return {
      state: 'urgent' as const,
      label: 'Due within 24h',
      countdownText,
    };
  }

  if (days <= 3) {
    return {
      state: 'soon' as const,
      label: 'Due soon',
      countdownText,
    };
  }

  return {
    state: 'upcoming' as const,
    label: 'Upcoming',
    countdownText,
  };
}

export function formatDueDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export function formatLeadTime(leadMinutes: number): string {
  if (leadMinutes === 0) return 'At due time';
  if (leadMinutes === 15) return '15m before';
  if (leadMinutes === 60) return '1h before';
  if (leadMinutes === 1440) return '1 day before';
  return `${leadMinutes}m before`;
}
