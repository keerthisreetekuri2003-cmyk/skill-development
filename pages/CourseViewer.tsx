import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/mockDatabase';
import { askTutor } from '../services/geminiService';
import { Course, Module, Progress } from '../types';
import { useAuth } from '../context/AuthContext';
import { CheckCircle, Circle, Play, MessageSquare, AlertCircle, X, ChevronRight } from 'lucide-react';
import ReactMarkdown from 'react-markdown'; // Assuming user has this or similar, if not I'll just render text
// Since I can't guarantee deps, I'll render text directly but styled well.

export const CourseViewer: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [currentModule, setCurrentModule] = useState<Module | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const load = async () => {
      if (!courseId || !user) return;
      const c = await api.getCourse(courseId);
      const p = await api.getProgress(user.id, courseId);
      if (c) {
        setCourse(c);
        setCurrentModule(c.modules[0]);
        setProgress(p);
      }
    };
    load();
  }, [courseId, user]);

  const handleModuleComplete = async () => {
    if (!user || !course || !currentModule || !progress) return;
    
    // Logic for quiz
    if (currentModule.type === 'quiz' && currentModule.quizData) {
      if (!quizSubmitted) {
        alert("Please submit the quiz first.");
        return;
      }
      if (score < 60) {
        alert("You need 60% to pass. Try again.");
        return;
      }
    }

    const newCompleted = [...progress.completedModuleIds];
    if (!newCompleted.includes(currentModule.id)) {
      newCompleted.push(currentModule.id);
    }
    
    const newProgress = { ...progress, completedModuleIds: newCompleted };
    await api.updateProgress(user.id, course.id, newProgress);
    setProgress(newProgress);

    // Find next module
    const idx = course.modules.findIndex(m => m.id === currentModule.id);
    if (idx < course.modules.length - 1) {
      setCurrentModule(course.modules[idx + 1]);
      // Reset quiz state
      setQuizAnswers({});
      setQuizSubmitted(false);
      setScore(0);
    } else {
      // Finished
      alert("Course Completed! You can now download your certificate.");
      navigate('/dashboard');
    }
  };

  const submitQuiz = () => {
    if (!currentModule?.quizData) return;
    let correct = 0;
    currentModule.quizData.forEach(q => {
      if (quizAnswers[q.id] === q.correctAnswer) correct++;
    });
    const finalScore = (correct / currentModule.quizData.length) * 100;
    setScore(finalScore);
    setQuizSubmitted(true);
  };

  const handleAiAsk = async () => {
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    const context = `Course: ${course?.title}. Module: ${currentModule?.title}. Content Snippet: ${currentModule?.content.substring(0, 200)}...`;
    const res = await askTutor(aiQuery, context);
    setAiResponse(res || '');
    setAiLoading(false);
  };

  if (!course || !currentModule || !progress) return <div>Loading...</div>;

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)] bg-slate-50">
      {/* Sidebar */}
      <div className="w-full lg:w-80 bg-white border-r border-slate-200 flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-800">{course.title}</h2>
          <div className="mt-2 text-xs text-slate-500 uppercase tracking-wider font-semibold">Modules</div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {course.modules.map((m, idx) => {
            const isCompleted = progress.completedModuleIds.includes(m.id);
            const isActive = m.id === currentModule.id;
            return (
              <button
                key={m.id}
                onClick={() => {
                   setCurrentModule(m);
                   setQuizSubmitted(false);
                   setQuizAnswers({});
                   setScore(0);
                }}
                className={`w-full text-left px-4 py-3 flex items-center gap-3 hover:bg-slate-50 transition-colors ${isActive ? 'bg-indigo-50 border-r-4 border-indigo-600' : ''}`}
              >
                {isCompleted ? <CheckCircle className="h-5 w-5 text-green-500 shrink-0" /> : <Circle className="h-5 w-5 text-slate-300 shrink-0" />}
                <div>
                  <div className="text-sm font-medium text-slate-700">{idx + 1}. {m.title}</div>
                  <div className="text-xs text-slate-400 capitalize">{m.type}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto p-6 lg:p-10 relative">
        <div className="max-w-3xl mx-auto">
          <div className="mb-6 flex justify-between items-center">
             <h1 className="text-2xl font-bold text-slate-900">{currentModule.title}</h1>
             <button 
               onClick={() => setAiPanelOpen(!aiPanelOpen)}
               className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800 font-medium"
             >
                <MessageSquare className="h-5 w-5" />
                AI Tutor
             </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-8 min-h-[400px]">
            {currentModule.type === 'video' && (
              <div className="aspect-video bg-slate-900 rounded-lg mb-6 flex items-center justify-center text-white relative overflow-hidden group">
                 {currentModule.videoUrl ? (
                    <iframe src={currentModule.videoUrl} className="w-full h-full" title="Video" frameBorder="0" allowFullScreen></iframe>
                 ) : (
                    <div className="text-center">
                       <Play className="h-12 w-12 mx-auto mb-2 opacity-50" />
                       <p>Video Placeholder</p>
                    </div>
                 )}
              </div>
            )}

            {currentModule.type === 'text' || currentModule.type === 'video' ? (
              <div className="prose prose-slate max-w-none">
                 <div className="whitespace-pre-wrap font-sans text-slate-700 leading-relaxed">
                    {currentModule.content}
                 </div>
              </div>
            ) : (
              /* Quiz Interface */
              <div className="space-y-6">
                {currentModule.quizData?.map((q, idx) => (
                   <div key={q.id} className="p-4 border border-slate-200 rounded-lg">
                      <p className="font-medium text-slate-900 mb-3">{idx + 1}. {q.question}</p>
                      <div className="space-y-2">
                        {q.options.map((opt, oIdx) => (
                           <label key={oIdx} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                             quizAnswers[q.id] === oIdx 
                               ? 'border-indigo-600 bg-indigo-50' 
                               : 'border-slate-200 hover:bg-slate-50'
                           } ${
                             quizSubmitted && q.correctAnswer === oIdx ? 'bg-green-50 border-green-500' : ''
                           } ${
                             quizSubmitted && quizAnswers[q.id] === oIdx && q.correctAnswer !== oIdx ? 'bg-red-50 border-red-500' : ''
                           }`}>
                             <input 
                               type="radio" 
                               name={`q-${q.id}`} 
                               disabled={quizSubmitted}
                               className="h-4 w-4 text-indigo-600 focus:ring-indigo-500"
                               onChange={() => setQuizAnswers(prev => ({...prev, [q.id]: oIdx}))}
                               checked={quizAnswers[q.id] === oIdx}
                             />
                             <span className="ml-3 text-sm text-slate-700">{opt}</span>
                           </label>
                        ))}
                      </div>
                   </div>
                ))}
                
                {!quizSubmitted ? (
                  <button 
                    onClick={submitQuiz}
                    className="w-full bg-indigo-600 text-white py-3 rounded-lg font-medium hover:bg-indigo-700"
                  >
                    Submit Answers
                  </button>
                ) : (
                  <div className={`p-4 rounded-lg text-center ${score >= 60 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    <p className="font-bold text-lg">Score: {score.toFixed(0)}%</p>
                    <p className="text-sm">{score >= 60 ? 'Passed! You can continue.' : 'Score too low. Please retry.'}</p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-6 flex justify-end">
            <button 
              onClick={handleModuleComplete}
              disabled={currentModule.type === 'quiz' && (!quizSubmitted || score < 60)}
              className="flex items-center gap-2 bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm shadow-indigo-200"
            >
              {progress.completedModuleIds.includes(currentModule.id) ? 'Next Lesson' : 'Mark as Complete'}
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
        
        {/* AI Tutor Panel */}
        {aiPanelOpen && (
          <div className="fixed bottom-6 right-6 w-96 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 flex flex-col max-h-[600px]">
            <div className="p-4 bg-indigo-600 text-white rounded-t-xl flex justify-between items-center">
               <div className="flex items-center gap-2">
                 <MessageSquare className="h-5 w-5" />
                 <span className="font-bold">AI Tutor</span>
               </div>
               <button onClick={() => setAiPanelOpen(false)}><X className="h-5 w-5" /></button>
            </div>
            <div className="p-4 flex-1 overflow-y-auto min-h-[200px] bg-slate-50">
               {!aiResponse && !aiLoading && <p className="text-slate-500 text-sm text-center mt-4">Ask me anything about this lesson!</p>}
               {aiLoading && (
                 <div className="flex justify-center p-4">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                 </div>
               )}
               {aiResponse && (
                 <div className="bg-white p-3 rounded-lg shadow-sm text-sm text-slate-700 border border-slate-200">
                    <ReactMarkdown>{aiResponse}</ReactMarkdown>
                 </div>
               )}
            </div>
            <div className="p-3 border-t border-slate-200 bg-white rounded-b-xl">
               <div className="flex gap-2">
                 <input 
                   type="text" 
                   value={aiQuery}
                   onChange={(e) => setAiQuery(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleAiAsk()}
                   placeholder="Ask a question..."
                   className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                 />
                 <button 
                   onClick={handleAiAsk}
                   className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700"
                 >
                   <ChevronRight className="h-5 w-5" />
                 </button>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};