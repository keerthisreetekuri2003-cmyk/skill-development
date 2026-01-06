import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/mockDatabase';
import { Course, User } from '../types';
import { useAuth } from '../context/AuthContext';
import { Award, Download, ArrowLeft } from 'lucide-react';

export const Certificate: React.FC = () => {
  const { courseId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [course, setCourse] = useState<Course | null>(null);
  
  useEffect(() => {
    const check = async () => {
       if (!user || !courseId) return;
       const p = await api.getProgress(user.id, courseId);
       if (!p.isCompleted) {
           alert("Course not completed yet!");
           navigate('/dashboard');
           return;
       }
       const c = await api.getCourse(courseId);
       setCourse(c || null);
    };
    check();
  }, [user, courseId]);

  if (!course || !user) return <div>Loading certificate...</div>;

  return (
    <div className="min-h-screen bg-slate-800 flex flex-col items-center justify-center p-4">
       <div className="mb-6 w-full max-w-4xl flex justify-between no-print">
          <button onClick={() => navigate('/dashboard')} className="text-white flex items-center gap-2 hover:text-slate-300">
             <ArrowLeft className="h-5 w-5" /> Back to Dashboard
          </button>
          <button 
             onClick={() => window.print()} 
             className="bg-white text-slate-900 px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-slate-100"
          >
             <Download className="h-5 w-5" /> Download / Print
          </button>
       </div>

       <div className="bg-white p-2 w-full max-w-4xl shadow-2xl">
          <div className="border-8 border-double border-indigo-900 p-10 text-center h-[600px] flex flex-col items-center justify-center bg-[url('https://www.transparenttextures.com/patterns/cream-paper.png')]">
             <div className="mb-8">
                <Award className="h-24 w-24 text-indigo-600 mx-auto mb-4" />
                <h1 className="text-5xl font-serif text-indigo-900 font-bold tracking-wider mb-2">CERTIFICATE</h1>
                <p className="text-xl text-indigo-800 uppercase tracking-widest">Of Completion</p>
             </div>

             <div className="mb-8 w-full">
                <p className="text-slate-500 italic mb-2">This is to certify that</p>
                <h2 className="text-4xl font-bold text-slate-900 border-b-2 border-slate-300 inline-block pb-2 px-8 font-serif">
                   {user.name}
                </h2>
             </div>

             <div className="mb-12">
                <p className="text-slate-500 italic mb-2">has successfully completed the course</p>
                <h3 className="text-3xl font-bold text-indigo-700 font-serif">{course.title}</h3>
                <p className="text-slate-600 mt-2">Demonstrating proficiency in {course.category} fundamentals.</p>
             </div>

             <div className="flex justify-between w-full px-20 mt-8">
                <div className="text-center">
                   <div className="h-px w-40 bg-slate-900 mb-2"></div>
                   <p className="text-sm font-bold text-slate-900 uppercase">Date</p>
                   <p className="text-xs text-slate-500">{new Date().toLocaleDateString()}</p>
                </div>
                
                <div className="w-24 h-24 bg-indigo-900 rounded-full flex items-center justify-center text-white font-bold border-4 border-yellow-500 shadow-lg relative bottom-6">
                    <span className="text-center text-xs">SKILL<br/>BRIDGE<br/>VERIFIED</span>
                </div>

                <div className="text-center">
                   <div className="font-script text-2xl text-slate-800 mb-1" style={{fontFamily: 'cursive'}}>John Doe</div>
                   <div className="h-px w-40 bg-slate-900 mb-2"></div>
                   <p className="text-sm font-bold text-slate-900 uppercase">Director</p>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};