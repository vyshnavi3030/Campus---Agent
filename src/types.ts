export type MainSection = 'home' | 'events' | 'lostfound' | 'notices' | 'study';
export type StudySubTab = 'doubt' | 'plan' | 'reminders' | 'notes' | 'quiz';

export interface DoubtMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  subject?: string;
  createdAt: string;
}

export interface StudyDay {
  dayNumber: number;
  dateLabel: string;
  focusTitle: string;
  topics: string[];
  practiceTask: string;
  estimatedMinutes: number;
  tip: string;
  completed?: boolean;
}

export interface StudyPlan {
  id: string;
  subject: string;
  examDate: string;
  dailyHours: number;
  focusTopics?: string;
  overview: string;
  totalDays: number;
  days: StudyDay[];
  createdAt: string;
}

export type ReminderPriority = 'high' | 'medium' | 'normal';

export interface DeadlineReminder {
  id: string;
  title: string;
  subject: string;
  dueAt: string;
  leadMinutes: number;
  priority: ReminderPriority;
  completed: boolean;
  notified?: boolean;
  createdAt: string;
}

export interface StudentNote {
  id: string;
  title: string;
  content: string;
  subject?: string;
  updatedAt: string;
}

export type EventCategory = 'Tech' | 'Academic' | 'Cultural' | 'Career';

export interface CampusEvent {
  id: string;
  title: string;
  category: EventCategory;
  dateLabel: string;
  timeLabel: string;
  location: string;
  organizer: string;
  description: string;
  image: string;
  attendees: number;
  capacity: number;
  joined: boolean;
}

export type LostFoundType = 'lost' | 'found';

export interface LostFoundItem {
  id: string;
  type: LostFoundType;
  title: string;
  location: string;
  dateLabel: string;
  description: string;
  contact: string;
  resolved: boolean;
  createdAt: string;
}

export type NoticeCategory = 'Academic' | 'Exam Cell' | 'Campus Life' | 'Hostel & Bus';

export interface CampusNotice {
  id: string;
  title: string;
  category: NoticeCategory;
  department: string;
  dateLabel: string;
  summary: string;
  details: string;
  pinned?: boolean;
  urgent?: boolean;
}

export interface CampusBuilding {
  id: string;
  code: string;
  name: string;
  zone: string;
  hours: string;
  walkMinutes: number;
  highlights: string[];
  x: number;
  y: number;
  accent: string;
}

export interface BusRoute {
  id: string;
  code: string;
  name: string;
  stops: string[];
  frequencyMinutes: number;
  departures: string[]; // HH:MM 24h format
  statusNote: string;
}
