import React, { useState, useRef, useEffect, useCallback } from 'react';
import type { Student, BehaviorLog } from '../types';
import { BehaviorType } from '../types';
import { verifyAttendancePhoto } from '../services/geminiService';
import { CloseIcon, CameraIcon, StarIcon } from './icons';

interface StudentAttendancePortalProps {
  students: Student[];
  onClose: () => void;
  onMarkPresent: (studentIds: string[], behavior: BehaviorLog) => void;
}

type Status = 'idle' | 'camera_on' | 'verifying' | 'success' | 'error' | 'already_marked';

const getTodayDateString = () => new Date().toISOString().split('T')[0];

const behaviorPoints: Record<BehaviorType, number> = {
  [BehaviorType.ATTENDANCE]: 5,
  [BehaviorType.PARTICIPATION]: 10,
  [BehaviorType.ASSIGNMENT_COMPLETED]: 25,
  [BehaviorType.HELPING_OTHERS]: 15,
  [BehaviorType.CREATIVE_IDEA]: 20,
  [BehaviorType.ABSENT]: -5,
};

const LoadingSpinner: React.FC<{ text: string }> = ({ text }) => (
    <div className="flex flex-col justify-center items-center space-y-2 text-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
        <span className="text-on-surface-secondary font-medium">{text}</span>
    </div>
);


export const StudentAttendancePortal: React.FC<StudentAttendancePortalProps> = ({ students, onClose, onMarkPresent }) => {
    const [selectedStudentId, setSelectedStudentId] = useState<string>('');
    const [status, setStatus] = useState<Status>('idle');
    const [errorMsg, setErrorMsg] = useState('');
    
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const cleanupCamera = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
    }, []);

    useEffect(() => {
        // Cleanup camera on component unmount
        return () => cleanupCamera();
    }, [cleanupCamera]);

    const handleStudentChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const studentId = e.target.value;
        setSelectedStudentId(studentId);
        const student = students.find(s => s.id === studentId);
        if (student?.attendance.lastAttendanceDate === getTodayDateString()) {
            setStatus('already_marked');
        } else {
            setStatus('idle');
        }
    }

    const startCamera = async () => {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
            try {
                cleanupCamera();
                const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
                streamRef.current = stream;
                if (videoRef.current) {
                    videoRef.current.srcObject = stream;
                }
                setStatus('camera_on');
            } catch (err) {
                console.error("Error accessing camera:", err);
                setErrorMsg('Could not access camera. Please check permissions.');
                setStatus('error');
            }
        }
    };
    
    const takePictureAndVerify = async () => {
        if (!videoRef.current || !canvasRef.current) return;
        setStatus('verifying');
        setErrorMsg('');

        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext('2d');
        context?.drawImage(video, 0, 0, canvas.width, canvas.height);

        const base64Image = canvas.toDataURL('image/jpeg').split(',')[1];
        cleanupCamera();

        try {
            const result = await verifyAttendancePhoto(base64Image);
            if (result.verified) {
                const newLog: BehaviorLog = {
                    id: `bl_att_${Date.now()}`,
                    type: BehaviorType.ATTENDANCE,
                    points: behaviorPoints[BehaviorType.ATTENDANCE],
                    date: new Date().toISOString(),
                    notes: 'Marked present via photo verification.'
                };
                onMarkPresent([selectedStudentId], newLog);
                setStatus('success');
                setTimeout(onClose, 2000); // Close modal after 2s
            } else {
                setErrorMsg(result.reason || 'Verification failed. Please try again.');
                setStatus('error');
            }
        } catch (e) {
            console.error(e);
            setErrorMsg('An error occurred during verification. Please try again.');
            setStatus('error');
        }
    };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4">
      <div className="bg-surface rounded-xl shadow-2xl w-full max-w-lg p-6 relative animate-fade-in-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-on-surface-secondary hover:text-on-surface">
            <CloseIcon className="w-6 h-6"/>
        </button>

        <h3 className="text-2xl font-bold mb-2">Student Attendance</h3>
        <p className="text-on-surface-secondary mb-4">Take a photo with the <span className="font-bold text-yellow-500">Golden Star</span> badge to mark your attendance!</p>
        
        <div className="space-y-4">
            <div>
                <label htmlFor="student-select" className="block text-sm font-semibold mb-1">1. Select Your Name</label>
                <select
                    id="student-select"
                    value={selectedStudentId}
                    onChange={handleStudentChange}
                    className="w-full bg-white border border-slate-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-primary"
                >
                    <option value="" disabled>-- Select your name --</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
            </div>

            <div className="bg-slate-800 rounded-lg overflow-hidden aspect-video flex items-center justify-center">
                {status !== 'camera_on' && (
                    <div className="text-slate-400 text-center p-4">
                        <CameraIcon className="w-16 h-16 mx-auto mb-2" />
                        Camera is off
                    </div>
                )}
                <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover ${status === 'camera_on' ? 'block' : 'hidden'}`}></video>
                <canvas ref={canvasRef} className="hidden"></canvas>
            </div>
            
             {status === 'verifying' && <LoadingSpinner text="Verifying photo with AI... Please wait." />}
             {status === 'success' && <div className="text-center p-4 bg-green-100 text-green-700 rounded-lg">Attendance marked successfully! +{behaviorPoints[BehaviorType.ATTENDANCE]} points!</div>}
             {status === 'error' && <div className="text-center p-4 bg-red-100 text-red-700 rounded-lg">{errorMsg}</div>}
             {status === 'already_marked' && <div className="text-center p-4 bg-blue-100 text-blue-700 rounded-lg">You have already marked your attendance for today!</div>}
            
            <div className="flex flex-col sm:flex-row gap-2">
                <button 
                    onClick={startCamera} 
                    disabled={!selectedStudentId || status === 'already_marked' || status === 'verifying' || status === 'camera_on'}
                    className="flex-1 bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                   <CameraIcon className="w-5 h-5 mr-2"/> Start Camera
                </button>
                <button 
                    onClick={takePictureAndVerify} 
                    disabled={status !== 'camera_on'}
                    className="flex-1 bg-primary hover:bg-primary-focus text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center disabled:bg-slate-300 disabled:cursor-not-allowed"
                >
                   <StarIcon className="w-5 h-5 mr-2"/> Capture & Verify
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};
