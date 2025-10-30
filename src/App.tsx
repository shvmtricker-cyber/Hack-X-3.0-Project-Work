import React, { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { StudentManagement } from './components/StudentManagement';
import { Attendance } from './components/Attendance';
import { useStudents } from './hooks/useStudents';
import { GeekRoomIcon, DashboardIcon, StudentsIcon, AttendanceIcon } from './components/icons';

type View = 'dashboard' | 'students' | 'attendance';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const studentData = useStudents();

  const NavItem: React.FC<{
    view: View;
    label: string;
    icon: React.ReactNode;
  }> = ({ view, label, icon }) => (
    <button
      onClick={() => setCurrentView(view)}
      className={`relative flex items-center w-full px-4 py-3 text-left transition-colors duration-200 rounded-lg group ${
        currentView === view
          ? 'bg-primary/10 text-primary font-semibold'
          : 'text-on-surface-secondary hover:bg-slate-100 hover:text-on-surface'
      }`}
    >
      {currentView === view && (
        <span className="absolute left-0 top-0 h-full w-1 bg-secondary rounded-r-full"></span>
      )}
      {icon}
      <span className="ml-4">{label}</span>
    </button>
  );

  return (
    <div className="flex flex-col md:flex-row h-screen font-sans bg-transparent">
      <aside className="w-full md:w-64 bg-white/80 backdrop-blur-sm md:border-r border-slate-200 p-4 flex flex-col">
        <div className="flex items-center mb-8 px-2">
          <GeekRoomIcon className="w-10 h-10 text-secondary" />
          <h1 className="text-xl font-bold ml-3 bg-gradient-to-r from-on-surface to-secondary bg-clip-text text-transparent">Geek Room</h1>
        </div>
        <nav className="flex flex-row md:flex-col gap-2">
          <NavItem view="dashboard" label="Dashboard" icon={<DashboardIcon className="w-6 h-6" />} />
          <NavItem view="students" label="Students" icon={<StudentsIcon className="w-6 h-6" />} />
          <NavItem view="attendance" label="Attendance" icon={<AttendanceIcon className="w-6 h-6" />} />
        </nav>
        <div className="mt-auto hidden md:block">
            <p className="text-xs text-center text-gray-400">© 2024 Geek Room</p>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        {currentView === 'dashboard' && <Dashboard students={studentData.students} />}
        {currentView === 'students' && <StudentManagement {...studentData} />}
        {currentView === 'attendance' && <Attendance students={studentData.students} />}
      </main>
    </div>
  );
};

export default App;
