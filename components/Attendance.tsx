import React from 'react';
import type { Student } from '../types';
import { AttendanceIcon } from './icons';

interface AttendanceProps {
  students: Student[];
}

export const Attendance: React.FC<AttendanceProps> = ({ students }) => {

  const calculateAttendance = (student: Student) => {
    const total = student.attendance.present + student.attendance.absent;
    if (total === 0) return { percentage: 'N/A', color: 'text-slate-500' };
    
    const percentage = (student.attendance.present / total) * 100;
    let color = 'text-green-500';
    if (percentage < 95) color = 'text-yellow-500';
    if (percentage < 90) color = 'text-red-500';

    return { percentage: `${percentage.toFixed(1)}%`, color };
  };

  const sortedStudents = [...students].sort((a,b) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h2 className="text-3xl font-bold">Attendance Monitor</h2>
        <p className="text-on-surface-secondary mt-1">
          Track and review student attendance records.
        </p>
      </div>
      
      <div className="bg-surface rounded-xl p-6 shadow-lg border border-slate-200">
        <div className="flex items-center mb-4">
            <AttendanceIcon className="w-6 h-6 mr-3 text-primary"/>
            <h3 className="text-xl font-bold">Attendance Records</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b-2 border-slate-200">
              <tr>
                <th className="p-3 text-sm font-semibold text-on-surface-secondary tracking-wider">Student</th>
                <th className="p-3 text-sm font-semibold text-on-surface-secondary tracking-wider text-center">Attendance %</th>
                <th className="p-3 text-sm font-semibold text-on-surface-secondary tracking-wider text-center">Present</th>
                <th className="p-3 text-sm font-semibold text-on-surface-secondary tracking-wider text-center">Absent</th>
                <th className="p-3 text-sm font-semibold text-on-surface-secondary tracking-wider">Badges</th>
              </tr>
            </thead>
            <tbody>
              {sortedStudents.map(student => {
                const { percentage, color } = calculateAttendance(student);
                return (
                  <tr key={student.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-3 flex items-center">
                       <img src={student.avatar} alt={student.name} className="w-10 h-10 rounded-full mr-4" />
                       <span className="font-medium text-on-surface">{student.name}</span>
                    </td>
                    <td className={`p-3 font-bold text-lg text-center ${color}`}>{percentage}</td>
                    <td className="p-3 text-center text-on-surface">{student.attendance.present}</td>
                    <td className="p-3 text-center text-on-surface">{student.attendance.absent}</td>
                    <td className="p-3">
                      <div className="flex gap-2">
                        {student.badges
                            .filter(b => b.id.includes('_att_'))
                            .map(badge => (
                                <span key={badge.id} title={badge.name} className="text-2xl cursor-help">{badge.icon}</span>
                            ))
                        }
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
