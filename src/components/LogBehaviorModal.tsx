import React, { useState } from 'react';
import type { Student, BehaviorLog } from '../types';
import { BehaviorType, Subject } from '../types';
import { CloseIcon } from './icons';

interface LogBehaviorModalProps {
  students: Student[];
  onClose: () => void;
  onLogBehavior: (studentIds: string[], behavior: BehaviorLog) => void;
}

const behaviorPoints: Record<BehaviorType, number> = {
  [BehaviorType.PARTICIPATION]: 10,
  [BehaviorType.ASSIGNMENT_COMPLETED]: 25,
  [BehaviorType.HELPING_OTHERS]: 15,
  [BehaviorType.ATTENDANCE]: 5,
  [BehaviorType.CREATIVE_IDEA]: 20,
  [BehaviorType.ABSENT]: -5,
};

export const LogBehaviorModal: React.FC<LogBehaviorModalProps> = ({ students, onClose, onLogBehavior }) => {
  const [selectedStudentIds, setSelectedStudentIds] = useState<string[]>([]);
  const [selectedBehavior, setSelectedBehavior] = useState<BehaviorType>(BehaviorType.PARTICIPATION);
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.GENERAL);
  const [notes, setNotes] = useState('');

  const handleStudentSelect = (studentId: string) => {
    setSelectedStudentIds(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedStudentIds.length === students.length) {
        setSelectedStudentIds([]);
    } else {
        setSelectedStudentIds(students.map(s => s.id));
    }
  }

  const handleSubmit = () => {
    if (selectedStudentIds.length === 0) {
      alert('Please select at least one student.');
      return;
    }

    const newLog: BehaviorLog = {
      id: `bl_${Date.now()}`,
      type: selectedBehavior,
      points: behaviorPoints[selectedBehavior],
      date: new Date().toISOString(),
      notes,
      subject: selectedBehavior !== BehaviorType.ATTENDANCE && selectedBehavior !== BehaviorType.ABSENT ? selectedSubject : undefined,
    };

    onLogBehavior(selectedStudentIds, newLog);
    onClose();
  };
  
  const isAttendanceBehavior = selectedBehavior === BehaviorType.ATTENDANCE || selectedBehavior === BehaviorType.ABSENT;
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-surface rounded-xl shadow-2xl w-full max-w-2xl p-6 relative animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-on-surface-secondary hover:text-on-surface">
            <CloseIcon className="w-6 h-6"/>
        </button>

        <h3 className="text-2xl font-bold mb-6">Log Behavior</h3>

        <div className="space-y-6">
            <div>
                <label className="block text-lg font-semibold mb-2">1. Select Students</label>
                <div className="max-h-48 overflow-y-auto bg-slate-50 p-3 rounded-lg border border-slate-300">
                    <div className="flex items-center mb-2">
                        <input
                            id="select-all"
                            type="checkbox"
                            checked={selectedStudentIds.length === students.length}
                            onChange={handleSelectAll}
                            className="w-4 h-4 text-primary bg-slate-100 border-slate-300 rounded focus:ring-primary"
                        />
                         <label htmlFor="select-all" className="ml-2 font-medium">Select All</label>
                    </div>
                    <hr className="border-slate-200 mb-2"/>
                    {students.map(student => (
                    <div key={student.id} className="flex items-center mb-2">
                        <input
                            id={student.id}
                            type="checkbox"
                            checked={selectedStudentIds.includes(student.id)}
                            onChange={() => handleStudentSelect(student.id)}
                             className="w-4 h-4 text-primary bg-slate-100 border-slate-300 rounded focus:ring-primary"
                        />
                        <label htmlFor={student.id} className="ml-2">{student.name}</label>
                    </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="behavior-select" className="block text-lg font-semibold mb-2">2. Choose Behavior</label>
                    <select
                        id="behavior-select"
                        value={selectedBehavior}
                        onChange={e => setSelectedBehavior(e.target.value as BehaviorType)}
                        className="w-full bg-white border border-slate-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        {Object.values(BehaviorType).map(type => (
                            <option key={type} value={type}>{type} ({behaviorPoints[type]} pts)</option>
                        ))}
                    </select>
                </div>
                {!isAttendanceBehavior && (
                     <div>
                        <label htmlFor="subject-select" className="block text-lg font-semibold mb-2">Subject</label>
                        <select
                            id="subject-select"
                            value={selectedSubject}
                            onChange={e => setSelectedSubject(e.target.value as Subject)}
                            className="w-full bg-white border border-slate-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            {Object.values(Subject).map(type => (
                                <option key={type} value={type}>{type}</option>
                            ))}
                        </select>
                    </div>
                )}
            </div>
             <div>
                <label htmlFor="notes" className="block text-lg font-semibold mb-2">3. Add Notes (Optional)</label>
                <textarea 
                    id="notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g., 'Led the group discussion on chapter 5.'"
                    className="w-full bg-white border border-slate-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-primary"
                    rows={3}
                ></textarea>
            </div>
        </div>

        <div className="mt-8 flex justify-end space-x-4">
          <button onClick={onClose} className="px-6 py-2 rounded-lg text-slate-800 bg-slate-200 hover:bg-slate-300 transition-colors">Cancel</button>
          <button onClick={handleSubmit} className="px-6 py-2 rounded-lg bg-primary hover:bg-primary-focus text-white font-bold transition-colors">Log Entry</button>
        </div>
      </div>
    </div>
  );
};
