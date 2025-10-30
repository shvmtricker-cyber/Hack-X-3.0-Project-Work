import React, { useState } from 'react';
import type { Student, BehaviorLog } from '../types';
import { LogBehaviorModal } from './LogBehaviorModal';
import { StudentAttendancePortal } from './StudentAttendancePortal';
import { AddStudentIcon, CameraIcon } from './icons';

interface StudentManagementProps {
  students: Student[];
  logBehavior: (studentIds: string[], behavior: BehaviorLog) => void;
  addStudent: (name: string) => void;
}

const ProgressBar: React.FC<{ progress: number }> = ({ progress }) => (
    <div className="w-full bg-slate-200 rounded-full h-2.5">
        <div className="bg-gradient-to-r from-secondary to-primary h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
    </div>
);


const StudentCard: React.FC<{ student: Student }> = ({ student }) => (
    <div className="bg-surface rounded-xl shadow-lg transition-all duration-300 hover:shadow-primary/20 hover:-translate-y-1 border border-slate-200 overflow-hidden flex flex-col">
        <div className="p-5 flex flex-col items-center text-center flex-grow">
            <img src={student.avatar} alt={student.name} className="w-24 h-24 rounded-full mb-4 border-4 border-secondary shadow-md" />
            <h4 className="text-lg font-bold text-on-surface">{student.name}</h4>
            <p className="text-sm font-medium text-secondary">{student.levelInfo.name}</p>
            <p className="text-4xl font-black text-primary my-2">{student.points} <span className="text-base font-medium text-on-surface-secondary">pts</span></p>
            <div className="flex flex-wrap justify-center gap-2 mt-2 h-8">
                {student.badges.map(badge => (
                    <span key={badge.id} title={`${badge.name}: ${badge.description}`} className="text-2xl cursor-help transition-transform hover:scale-125">{badge.icon}</span>
                ))}
            </div>
        </div>
        <div className="bg-slate-50 px-4 py-3 w-full mt-auto">
            <p className="text-xs text-on-surface-secondary text-center mb-1 font-medium">
                Level {student.levelInfo.level} Progress ({student.levelInfo.progress}%)
            </p>
            <ProgressBar progress={student.levelInfo.progress} />
            <p className="text-xs text-on-surface-secondary text-center mt-1">
                {student.levelInfo.pointsForNextLevel !== student.points ? `${student.levelInfo.pointsForNextLevel - student.points} pts to next level` : 'Max Level!'}
            </p>
        </div>
    </div>
);

const AddStudentForm: React.FC<{ addStudent: (name: string) => void }> = ({ addStudent }) => {
    const [name, setName] = useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            addStudent(name.trim());
            setName('');
        }
    };
    
    return (
        <form onSubmit={handleSubmit} className="flex gap-2">
            <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="New student's name"
                className="flex-grow bg-white border border-slate-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button type="submit" className="bg-secondary hover:bg-secondary-focus text-white font-bold py-2 px-4 rounded-md transition-colors flex items-center">
               <AddStudentIcon className="w-5 h-5 mr-2" /> Add
            </button>
        </form>
    )
}

export const StudentManagement: React.FC<StudentManagementProps> = ({ students, logBehavior, addStudent }) => {
  const [isLogModalOpen, setIsLogModalOpen] = useState(false);
  const [isAttendancePortalOpen, setIsAttendancePortalOpen] = useState(false);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-3xl font-bold">Student Roster</h2>
           <p className="text-on-surface-secondary mt-1">Manage student profiles and track behavior.</p>
        </div>
        <div className="flex gap-2">
            <button
            onClick={() => setIsAttendancePortalOpen(true)}
            className="bg-secondary hover:bg-secondary-focus text-white font-bold py-2 px-6 rounded-lg transition-colors shadow-lg flex items-center"
            >
                <CameraIcon className="w-5 h-5 mr-2" />
                Student Attendance
            </button>
            <button
            onClick={() => setIsLogModalOpen(true)}
            className="bg-primary hover:bg-primary-focus text-white font-bold py-2 px-6 rounded-lg transition-colors shadow-lg"
            >
            Log Behavior
            </button>
        </div>
      </div>

      <div className="bg-surface rounded-xl p-6 shadow-lg border border-slate-200">
        <h3 className="text-xl font-bold mb-4">Add a New Student</h3>
        <AddStudentForm addStudent={addStudent} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {students.map(student => (
          <StudentCard key={student.id} student={student} />
        ))}
      </div>

      {isLogModalOpen && (
        <LogBehaviorModal
          students={students}
          onClose={() => setIsLogModalOpen(false)}
          onLogBehavior={logBehavior}
        />
      )}

      {isAttendancePortalOpen && (
        <StudentAttendancePortal
            students={students}
            onClose={() => setIsAttendancePortalOpen(false)}
            onMarkPresent={logBehavior}
        />
      )}
    </div>
  );
};
