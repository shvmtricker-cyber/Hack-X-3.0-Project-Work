export enum BehaviorType {
  PARTICIPATION = 'Class Participation',
  ASSIGNMENT_COMPLETED = 'Assignment Completed',
  HELPING_OTHERS = 'Helping Others',
  ATTENDANCE = 'Excellent Attendance',
  CREATIVE_IDEA = 'Creative Idea',
  ABSENT = 'Absent',
}

export enum Subject {
  MATH = 'Math',
  SCIENCE = 'Science',
  HISTORY = 'History',
  ENGLISH = 'English',
  ART = 'Art',
  GENERAL = 'General',
}

export interface BehaviorLog {
  id: string;
  type: BehaviorType;
  points: number;
  date: string; // ISO string
  notes?: string;
  subject?: Subject;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // Emoji or SVG string
}

export interface LevelInfo {
  level: number;
  name: string;
  progress: number; // 0-100 percentage
  pointsForNextLevel: number;
  currentLevelBasePoints: number;
}


export interface Student {
  id: string;
  name: string;
  avatar: string;
  points: number;
  levelInfo: LevelInfo;
  behaviorLog: BehaviorLog[];
  badges: Badge[];
  attendance: {
    present: number;
    absent: number;
    lastAttendanceDate?: string; // YYYY-MM-DD
  };
}
