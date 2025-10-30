import { useState, useCallback } from 'react';
import type { Student, BehaviorLog, Badge, LevelInfo, Subject } from '../types';
import { BehaviorType } from '../types';

export const LEVEL_THRESHOLDS = [
  { level: 1, points: 0, name: 'Rookie' },
  { level: 2, points: 100, name: 'Apprentice' },
  { level: 3, points: 250, name: 'Journeyman' },
  { level: 4, points: 500, name: 'Expert' },
  { level: 5, points: 1000, name: 'Master' },
];

export const calculateLevelInfo = (points: number): LevelInfo => {
  let currentLevelInfo = LEVEL_THRESHOLDS[0];
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (points >= LEVEL_THRESHOLDS[i].points) {
      currentLevelInfo = LEVEL_THRESHOLDS[i];
      break;
    }
  }

  const nextLevelIndex = LEVEL_THRESHOLDS.findIndex(l => l.level === currentLevelInfo.level + 1);
  const nextLevelInfo = nextLevelIndex !== -1 ? LEVEL_THRESHOLDS[nextLevelIndex] : null;

  const currentLevelBasePoints = currentLevelInfo.points;
  
  if (!nextLevelInfo) {
    return { ...currentLevelInfo, progress: 100, pointsForNextLevel: points, currentLevelBasePoints };
  }

  const pointsForNextLevel = nextLevelInfo.points;
  const pointsInCurrentLevel = points - currentLevelBasePoints;
  const pointsNeededForNextLevel = pointsForNextLevel - currentLevelBasePoints;
  const progress = pointsNeededForNextLevel > 0 ? Math.min(100, Math.floor((pointsInCurrentLevel / pointsNeededForNextLevel) * 100)) : 100;

  return { ...currentLevelInfo, progress, pointsForNextLevel, currentLevelBasePoints };
};

const DIAMOND_BADGE: Badge = { id: 'b_diamond', name: 'Diamond Performer', description: 'Awarded to the student with the highest points in the class.', icon: '💎' };
const GOLD_ATTENDANCE_BADGE: Badge = { id: 'b_att_gold', name: 'Gold Attendance', description: 'Awarded for over 98% attendance.', icon: '🥇' };
const SILVER_ATTENDANCE_BADGE: Badge = { id: 'b_att_silver', name: 'Silver Attendance', description: 'Awarded for over 95% attendance.', icon: '🥈' };
const BRONZE_ATTENDANCE_BADGE: Badge = { id: 'b_att_bronze', name: 'Bronze Attendance', description: 'Awarded for over 90% attendance.', icon: '🥉' };

const initialBadges: Badge[] = [
    { id: 'b1', name: 'Star Helper', description: 'Awarded for helping classmates.', icon: '🌟' },
    { id: 'b2', name: 'Perfect Attendance', description: 'Never missed a class in a month.', icon: '🗓️' },
    { id: 'b3', name: 'Curiosity Captain', description: 'Asked a great, insightful question.', icon: '🤔' },
    DIAMOND_BADGE,
    GOLD_ATTENDANCE_BADGE,
    SILVER_ATTENDANCE_BADGE,
    BRONZE_ATTENDANCE_BADGE,
];

const rawInitialStudents: Omit<Student, 'levelInfo'>[] = [
  {
    id: 's1',
    name: 'Asees Kaur',
    avatar: `https://i.pravatar.cc/150?u=asees-kaur`,
    points: 275,
    attendance: { present: 28, absent: 1, lastAttendanceDate: '2024-01-01' },
    behaviorLog: [{ id: 'bl1', type: BehaviorType.PARTICIPATION, points: 10, date: new Date().toISOString() }],
    badges: [initialBadges[0]],
  },
  {
    id: 's2',
    name: 'Bani Singh',
    avatar: `https://i.pravatar.cc/150?u=bani-singh`,
    points: 150,
    attendance: { present: 29, absent: 0, lastAttendanceDate: '2024-01-01' },
    behaviorLog: [{ id: 'bl3', type: BehaviorType.HELPING_OTHERS, points: 15, date: new Date().toISOString() }],
    badges: [initialBadges[0], initialBadges[2]],
  },
  {
    id: 's3',
    name: 'Channpreet Gill',
    avatar: `https://i.pravatar.cc/150?u=channpreet-gill`,
    points: 80,
    attendance: { present: 25, absent: 4, lastAttendanceDate: '2024-01-01' },
    behaviorLog: [{ id: 'bl5', type: BehaviorType.PARTICIPATION, points: 10, date: new Date().toISOString() }],
    badges: [],
  },
   {
    id: 's4',
    name: 'Dilreet Dhillon',
    avatar: `https://i.pravatar.cc/150?u=dilreet-dhillon`,
    points: 520,
    attendance: { present: 28, absent: 1, lastAttendanceDate: '2024-01-01' },
    behaviorLog: [{ id: 'bl7', type: BehaviorType.CREATIVE_IDEA, points: 20, date: new Date().toISOString() }],
    badges: [initialBadges[1]],
  },
   {
    id: 's5',
    name: 'Ekam Sandhu',
    avatar: `https://i.pravatar.cc/150?u=ekam-sandhu`,
    points: 35,
    attendance: { present: 27, absent: 2, lastAttendanceDate: '2024-01-01' },
    behaviorLog: [],
    badges: [],
  }
];

const initialStudentsWithLevels: Student[] = rawInitialStudents.map(s => ({
    ...s,
    levelInfo: calculateLevelInfo(s.points)
}));


export const useStudents = () => {
  const [students, setStudents] = useState<Student[]>(initialStudentsWithLevels);
  const [badges] = useState<Badge[]>(initialBadges);

  const checkAndAwardBadges = useCallback((updatedStudents: Student[]): Student[] => {
    // Diamond Badge Logic
    const topStudent = updatedStudents.reduce((prev, current) => (prev.points > current.points) ? prev : current, updatedStudents[0]);
    
    let studentsWithBadges = updatedStudents.map(student => {
        // Remove diamond badge from everyone first
        let newBadges = student.badges.filter(b => b.id !== DIAMOND_BADGE.id);
        
        // Award to top student
        if (student.id === topStudent.id) {
            if (!newBadges.some(b => b.id === DIAMOND_BADGE.id)) {
                newBadges.push(DIAMOND_BADGE);
            }
        }
        
        // Attendance Badge Logic
        const totalDays = student.attendance.present + student.attendance.absent;
        const attendancePercentage = totalDays > 0 ? (student.attendance.present / totalDays) * 100 : 100;
        
        // Remove all attendance badges first
        newBadges = newBadges.filter(b => ![GOLD_ATTENDANCE_BADGE.id, SILVER_ATTENDANCE_BADGE.id, BRONZE_ATTENDANCE_BADGE.id].includes(b.id));

        // Award highest applicable badge
        if (attendancePercentage > 98) {
            newBadges.push(GOLD_ATTENDANCE_BADGE);
        } else if (attendancePercentage > 95) {
            newBadges.push(SILVER_ATTENDANCE_BADGE);
        } else if (attendancePercentage > 90) {
            newBadges.push(BRONZE_ATTENDANCE_BADGE);
        }

        return { ...student, badges: newBadges };
    });

    return studentsWithBadges;
  }, []);

  const processStudentUpdates = (updateFn: (prev: Student[]) => Student[]) => {
      setStudents(prev => {
          const updated = updateFn(prev);
          return checkAndAwardBadges(updated);
      });
  }

  const logBehavior = (studentIds: string[], behavior: BehaviorLog) => {
    processStudentUpdates(prevStudents =>
      prevStudents.map(student => {
        if (studentIds.includes(student.id)) {
          const newPoints = student.points + behavior.points;
          const newAttendance = { ...student.attendance };
          if (behavior.type === BehaviorType.ATTENDANCE) {
              newAttendance.present += 1;
              newAttendance.lastAttendanceDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
          } else if (behavior.type === BehaviorType.ABSENT) {
              newAttendance.absent += 1;
          }
          return {
            ...student,
            points: newPoints,
            levelInfo: calculateLevelInfo(newPoints),
            behaviorLog: [behavior, ...student.behaviorLog],
            attendance: newAttendance,
          };
        }
        return student;
      })
    );
  };
  
  const addStudent = (name: string) => {
    const newId = `s${Date.now()}`;
    const newStudent: Student = {
        id: newId,
        name,
        avatar: `https://i.pravatar.cc/150?u=${newId}`,
        points: 0,
        levelInfo: calculateLevelInfo(0),
        behaviorLog: [],
        badges: [],
        attendance: { present: 0, absent: 0, lastAttendanceDate: undefined },
    };
    processStudentUpdates(prev => [...prev, newStudent]);
  };
  
  return { students, badges, logBehavior, addStudent };
};
