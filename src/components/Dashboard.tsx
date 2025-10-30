import React, { useMemo } from 'react';
import type { Student } from '../types';
import { Subject } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { AIAssistant } from './AIAssistant';
import { LeaderboardIcon, TrophyIcon, StarIcon, UsersIcon } from './icons';

interface DashboardProps {
  students: Student[];
}

const StatCard: React.FC<{ icon: React.ReactNode; title: string; value: string | number; colorClass: string }> = ({ icon, title, value, colorClass }) => (
    <div className="bg-surface rounded-xl p-5 flex items-center gap-5 shadow-lg border border-slate-200">
        <div className={`p-4 rounded-lg bg-opacity-10 ${colorClass}`}>
            {icon}
        </div>
        <div>
            <p className="text-sm text-on-surface-secondary font-medium">{title}</p>
            <p className="text-2xl font-bold text-on-surface">{value}</p>
        </div>
    </div>
);


const Leaderboard: React.FC<{ students: Student[] }> = ({ students }) => {
  const sortedStudents = [...students].sort((a, b) => b.points - a.points).slice(0, 5);
  const rankColors = ['text-yellow-400', 'text-gray-400', 'text-amber-600'];

  return (
    <div className="bg-surface rounded-xl p-6 shadow-lg border border-slate-200">
      <h3 className="text-xl font-bold mb-4 flex items-center">
        <LeaderboardIcon className="w-6 h-6 mr-3 text-primary" />
        Top Performers
      </h3>
      <ul className="space-y-4">
        {sortedStudents.map((student, index) => (
          <li key={student.id} className="flex items-center justify-between transition-all duration-200 hover:bg-slate-100 p-2 -m-2 rounded-lg">
            <div className="flex items-center">
               {index < 3 ? (
                <TrophyIcon className={`w-7 h-7 mr-3 ${rankColors[index]}`} />
               ) : (
                <span className="text-lg font-bold text-on-surface-secondary w-7 text-center mr-3">{index + 1}</span>
               )}
              <img src={student.avatar} alt={student.name} className="w-10 h-10 rounded-full mr-4 border-2 border-secondary" />
              <div>
                <span className="font-medium flex items-center">{student.name} {student.badges.some(b => b.id === 'b_diamond') && <span className="ml-2" title="Diamond Performer">💎</span>}</span>
                <p className="text-xs text-on-surface-secondary">Level {student.levelInfo.level} - {student.levelInfo.name}</p>
              </div>
            </div>
            <span className="font-bold text-primary text-lg">{student.points} pts</span>
          </li>
        ))}
      </ul>
    </div>
  );
};


const PerformanceChart: React.FC<{ students: Student[] }> = ({ students }) => {
   const chartData = students.map(s => ({ name: s.name.split(' ')[0], points: s.points }));
   const colors = ['#8B5CF6', '#A78BFA', '#C4B5FD', '#2DD4BF', '#5EEAD4'];

    return (
        <div className="bg-surface rounded-xl p-6 shadow-lg h-96 border border-slate-200">
            <h3 className="text-xl font-bold mb-4">Class Points Distribution</h3>
            <ResponsiveContainer width="100%" height="90%">
                <BarChart data={chartData} margin={{ top: 5, right: 20, left: -15, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" stroke="#64748B" />
                    <YAxis stroke="#64748B" />
                    <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '0.75rem' }} cursor={{fill: 'rgba(124, 58, 237, 0.1)'}} />
                    <Legend />
                    <Bar dataKey="points" name="Points" radius={[4, 4, 0, 0]}>
                       {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

const SubjectPerformanceChart: React.FC<{ students: Student[] }> = ({ students }) => {
    const subjectData = useMemo(() => {
        const pointsBySubject = students.flatMap(s => s.behaviorLog)
            .reduce((acc, log) => {
                const subject = log.subject || Subject.GENERAL;
                if(log.points > 0) {
                    acc[subject] = (acc[subject] || 0) + log.points;
                }
                return acc;
            }, {} as Record<Subject, number>);
        
        return Object.entries(pointsBySubject).map(([name, points]) => ({ name, points }));
    }, [students]);

    const colors = ['#7C3AED', '#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#6B7280'];

    return (
         <div className="bg-surface rounded-xl p-6 shadow-lg h-96 border border-slate-200">
            <h3 className="text-xl font-bold mb-4">Points by Subject</h3>
            <ResponsiveContainer width="100%" height="90%">
                 <BarChart data={subjectData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" stroke="#64748B" />
                    <YAxis type="category" dataKey="name" stroke="#64748B" width={80} />
                    <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '0.75rem' }} cursor={{fill: 'rgba(124, 58, 237, 0.1)'}} />
                    <Bar dataKey="points" name="Points Awarded" radius={[0, 4, 4, 0]}>
                        {subjectData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
}


export const Dashboard: React.FC<DashboardProps> = ({ students }) => {
  const { totalPoints, averagePoints } = useMemo(() => {
    if (students.length === 0) return { totalPoints: 0, averagePoints: 0 };
    const total = students.reduce((sum, s) => sum + s.points, 0);
    return {
        totalPoints: total,
        averagePoints: Math.round(total / students.length)
    };
  }, [students]);

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h2 className="text-3xl font-bold">Classroom Dashboard</h2>
        <p className="text-on-surface-secondary mt-1">Welcome back, here's a snapshot of your class.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard icon={<StarIcon className="w-7 h-7"/>} title="Total Points Awarded" value={totalPoints} colorClass="text-primary" />
        <StatCard icon={<TrophyIcon className="w-7 h-7"/>} title="Class Average" value={`${averagePoints} pts`} colorClass="text-yellow-400" />
        <StatCard icon={<UsersIcon className="w-7 h-7"/>} title="Active Students" value={students.length} colorClass="text-secondary" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <Leaderboard students={students} />
        </div>
        <div className="lg:col-span-2">
            <PerformanceChart students={students}/>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <SubjectPerformanceChart students={students} />
        <AIAssistant students={students} />
      </div>
    </div>
  );
};
