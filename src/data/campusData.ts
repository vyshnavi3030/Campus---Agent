import type {
  BusRoute,
  CampusBuilding,
  CampusEvent,
  CampusNotice,
  LostFoundItem,
} from '../types';

export const HERO_CAMPUS_IMAGE =
  '/src/assets/images/hero_campus_quad_1796398477228.jpg';

export const INITIAL_EVENTS: CampusEvent[] = [
  {
    id: 'evt-hackathon',
    title: 'Winter AI & Systems Hackathon',
    category: 'Tech',
    dateLabel: 'Dec 12, 2026',
    timeLabel: '9:00 AM – 8:00 PM',
    location: 'Innovation Lab · Block C',
    organizer: 'ACM Student Chapter',
    description:
      'Build real-world campus tools and AI prototypes in teams of 2–4. Free meals, cloud credits, and alumni mentorship included.',
    image: '/src/assets/images/event_ai_hackathon_1796398476854.jpg',
    attendees: 142,
    capacity: 180,
    joined: false,
  },
  {
    id: 'evt-symposium',
    title: 'Robotics & Future Tech Keynote',
    category: 'Academic',
    dateLabel: 'Dec 14, 2026',
    timeLabel: '2:00 PM – 4:30 PM',
    location: 'Main Auditorium · Hall A',
    organizer: 'Department of Computer Science',
    description:
      'Guest lecture on autonomous systems, embedded intelligence, and undergraduate research fellowships for Spring 2027.',
    image: '/src/assets/images/event_tech_symposium_1796398477889.jpg',
    attendees: 215,
    capacity: 260,
    joined: true,
  },
  {
    id: 'evt-music',
    title: 'Campus Acoustic Twilight Night',
    category: 'Cultural',
    dateLabel: 'Dec 16, 2026',
    timeLabel: '6:00 PM – 9:30 PM',
    location: 'Central Quad Lawn',
    organizer: 'Cultural & Music Society',
    description:
      'Unwind after lab finals with live acoustic sets from student bands, hot cocoa stalls, and open-mic performances.',
    image: '/src/assets/images/event_campus_music_1796398477941.jpg',
    attendees: 188,
    capacity: 300,
    joined: false,
  },
  {
    id: 'evt-career',
    title: 'Engineering & Design Career Expo',
    category: 'Career',
    dateLabel: 'Dec 19, 2026',
    timeLabel: '10:30 AM – 4:00 PM',
    location: 'Student Union Atrium',
    organizer: 'Career Placement Cell',
    description:
      'Meet 35+ hiring engineering teams for summer internships, portfolio reviews, and on-spot technical interviews.',
    image: '/src/assets/images/event_career_fair_1796398478644.jpg',
    attendees: 164,
    capacity: 250,
    joined: false,
  },
];

export const INITIAL_LOST_FOUND: LostFoundItem[] = [
  {
    id: 'lf-1',
    type: 'found',
    title: 'Silver Casio Scientific Calculator (fx-991EX)',
    location: 'Central Library · 2nd Floor Quiet Zone',
    dateLabel: 'Today · 8:40 AM',
    description:
      'Found on Desk 14 near the east windows with a small blue sticker on the slide cover. Handed over to the Library Help Desk.',
    contact: 'Library Desk · Ext. 204',
    resolved: false,
    createdAt: '2026-12-04T08:40:00',
  },
  {
    id: 'lf-2',
    type: 'lost',
    title: 'Navy Blue Hydro Flask Bottle (32 oz)',
    location: 'Innovation Lab · Room 302',
    dateLabel: 'Yesterday · 4:15 PM',
    description:
      'Left near the front projector table after the Data Structures lab session. Has a campus robotics club decal.',
    contact: 'alex.m@campus.edu',
    resolved: false,
    createdAt: '2026-12-03T16:15:00',
  },
  {
    id: 'lf-3',
    type: 'found',
    title: 'Student ID Card & Keychain Lanyard',
    location: 'North Gate Shuttle Stop',
    dateLabel: 'Dec 2 · 5:30 PM',
    description:
      'Blue lanyard with dorm key and student card found on the shuttle bench. Available for pickup at Student Security Office.',
    contact: 'Security Office · Gate 1',
    resolved: false,
    createdAt: '2026-12-02T17:30:00',
  },
];

export const INITIAL_NOTICES: CampusNotice[] = [
  {
    id: 'not-1',
    title: 'End-Semester Theory Exam Schedule Published',
    category: 'Exam Cell',
    department: 'Office of Examinations',
    dateLabel: 'Dec 4, 2026',
    summary:
      'Final seating charts and room numbers for CS, ECE, and Mathematics courses are now live for Dec 15–23.',
    details:
      'Students must carry their physical Campus ID card and admit slip 20 minutes prior to exam start. Calculators without wireless connectivity are permitted for Engineering and Calculus papers.',
    pinned: true,
    urgent: true,
  },
  {
    id: 'not-2',
    title: 'Central Library Extended 24-Hour Study Hours',
    category: 'Academic',
    department: 'Central Library',
    dateLabel: 'Dec 3, 2026',
    summary:
      'Floors 1 and 2 remain open overnight from Dec 5 through Dec 23 for finals preparation.',
    details:
      'Quiet group study pods can be booked at the front kiosk for 2-hour slots. Late-night campus shuttle Route B runs every 30 minutes until 1:00 AM.',
    pinned: true,
    urgent: false,
  },
  {
    id: 'not-3',
    title: 'Winter Shuttle Timetable Adjustments',
    category: 'Hostel & Bus',
    department: 'Campus Transport',
    dateLabel: 'Dec 2, 2026',
    summary:
      'Extra morning Express buses added between North Gate, Academic Commons, and Hostel Block B.',
    details:
      'Peak-hour buses between 8:00 AM and 10:00 AM now depart every 10 minutes. Check the Campus Map & Bus Timings panel for exact departure times.',
    pinned: false,
    urgent: false,
  },
  {
    id: 'not-4',
    title: 'Spring Semester Research Grant Applications',
    category: 'Campus Life',
    department: 'Undergraduate Research Office',
    dateLabel: 'Nov 30, 2026',
    summary:
      'Submit 1-page project proposals for up to $1,500 in lab hardware and conference travel support.',
    details:
      'Open to all second- and third-year undergraduates with a faculty mentor endorsement. Submissions close Dec 20 at 11:59 PM.',
    pinned: false,
    urgent: false,
  },
];

export const CAMPUS_BUILDINGS: CampusBuilding[] = [
  {
    id: 'bld-academic',
    code: 'A1',
    name: 'Academic Commons',
    zone: 'Central Quad East',
    hours: '7:00 AM – 10:00 PM',
    walkMinutes: 2,
    highlights: ['Lecture Halls 101–210', 'Exam Cell Office', 'Faculty Advising'],
    x: 68,
    y: 34,
    accent: '#2563EB',
  },
  {
    id: 'bld-library',
    code: 'L1',
    name: 'Central Library',
    zone: 'North Quad',
    hours: 'Open 24 Hours (Finals)',
    walkMinutes: 3,
    highlights: ['24/7 Quiet Floors', 'Lost & Found Desk', 'Digital Media Archive'],
    x: 46,
    y: 22,
    accent: '#0284C7',
  },
  {
    id: 'bld-innovation',
    code: 'C2',
    name: 'Innovation & CS Lab',
    zone: 'West Campus',
    hours: '7:30 AM – 11:30 PM',
    walkMinutes: 4,
    highlights: ['AI & Robotics Studio', 'Hackathon Arena', '24h Compute Terminals'],
    x: 24,
    y: 42,
    accent: '#4F46E5',
  },
  {
    id: 'bld-union',
    code: 'U1',
    name: 'Student Union & Dining',
    zone: 'South Plaza',
    hours: '7:00 AM – 11:00 PM',
    walkMinutes: 3,
    highlights: ['Main Cafeteria', 'Career Placement Atrium', 'Club Rooms'],
    x: 52,
    y: 66,
    accent: '#0EA5E9',
  },
  {
    id: 'bld-gate',
    code: 'G1',
    name: 'North Shuttle Gate',
    zone: 'Campus Perimeter',
    hours: '6:00 AM – 1:00 AM',
    walkMinutes: 5,
    highlights: ['Bus Bay A, B & Express', 'Security Help Desk', 'Bike Share Dock'],
    x: 18,
    y: 74,
    accent: '#0D9488',
  },
];

export const BUS_ROUTES: BusRoute[] = [
  {
    id: 'bus-a',
    code: 'Route A',
    name: 'North Gate Loop',
    stops: ['North Gate', 'Innovation Lab', 'Academic Commons', 'Student Union'],
    frequencyMinutes: 15,
    departures: [
      '07:30', '07:45', '08:00', '08:15', '08:30', '08:45', '09:00', '09:15',
      '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '13:00',
      '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00',
      '17:30', '18:00', '18:30', '19:00', '19:30', '20:00', '21:00', '22:00',
    ],
    statusNote: 'Running on schedule',
  },
  {
    id: 'bus-b',
    code: 'Route B',
    name: 'Hostel & Library Night Shuttle',
    stops: ['Hostel Block A/B', 'Central Library', 'Student Union', 'North Gate'],
    frequencyMinutes: 20,
    departures: [
      '07:40', '08:00', '08:20', '08:40', '09:00', '09:20', '09:40', '10:00',
      '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00',
      '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00',
      '22:30', '23:00', '23:30', '00:00', '00:30',
    ],
    statusNote: 'Extended until 12:30 AM for finals',
  },
  {
    id: 'bus-c',
    code: 'Express C',
    name: 'Metro Station Direct',
    stops: ['North Shuttle Gate', 'Tech Park Metro', 'Central Station'],
    frequencyMinutes: 30,
    departures: [
      '07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '11:00',
      '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '17:30', '18:00',
      '18:30', '19:00', '20:00', '21:00',
    ],
    statusNote: 'Non-stop from Gate 1',
  },
];
