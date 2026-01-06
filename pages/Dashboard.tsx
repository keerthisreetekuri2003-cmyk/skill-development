import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/mockDatabase';
import { Course, Enrollment, Progress } from '../types';
import { Link } from 'react-router-dom';
import { Award, Book, Clock, PlayCircle } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [progressData, setProgressData] = useState<Record<string, Progress>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      const [myEnrollments, allCourses] = await Promise.all([
        api.getMyEnrollments(user.id),
        api.getCourses()
      ]);

      const progressMap: Record<string, Progress> = {};
      for (const enr of myEnrollments) {
        progressMap[enr.courseId] = await api.getProgress(user.id, enr.courseId);
      }

      setEnrollments(myEnrollments);
      setCourses(allCourses);
      setProgressData(progressMap);
      setLoading(false);
    };

    fetchData();
  }, [user]);

  if (loading) return <div className="p-8 text-center">Loading dashboard...</div>;

  const enrolledCourses = courses.filter(c => enrollments.some(e => e.courseId === c.id));
  // Explicitly type p as Progress to avoid TS error with Object.values returning unknown[]
  const completedCount = Object.values(progressData).filter((p: Progress) => p.isCompleted).length;

  // Data for charts
  const activeCount = enrolledCourses.length - completedCount;
  const statData = [
    { name: 'Completed', value: completedCount, color: '#10B981' },
    { name: 'Active', value: activeCount, color: '#6366F1' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600">Welcome back, {user?.name}. Track your skill development journey.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Stats Card */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-blue-100 p-3 rounded-full">
              <Book className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Enrolled Courses</p>
              <h3 className="text-2xl font-bold text-slate-900">{enrolledCourses.length}</h3>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-green-100 p-3 rounded-full">
              <Award className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500 font-medium">Certificates Earned</p>
              <h3 className="text-2xl font-bold text-slate-900">{completedCount}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
            <div>
               <p className="text-sm text-slate-500 font-medium mb-1">Status Overview</p>
               <div className="h-20 w-20">
                 {enrolledCourses.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={statData} innerRadius={15} outerRadius={30} paddingAngle={5} dataKey="value">
                        {statData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                 ) : (
                   <div className="h-full w-full rounded-full border-2 border-slate-100 border-dashed" />
                 )}
               </div>
            </div>
            <div className="text-right">
                <Link to="/courses" className="text-sm text-indigo-600 font-medium hover:underline">Browse Catalog &rarr;</Link>
            </div>
        </div>
      </div>

      <h2 className="text-lg font-bold text-slate-900 mb-4">My Learning</h2>
      
      {enrolledCourses.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
          <p className="text-slate-500 mb-4">You haven't enrolled in any courses yet.</p>
          <Link to="/courses" className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
            Find a Course
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {enrolledCourses.map(course => {
            const prog = progressData[course.id];
            const percent = Math.round((prog.completedModuleIds.length / course.modules.length) * 100);
            
            return (
              <div key={course.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="inline-block px-2 py-1 text-xs font-semibold bg-indigo-50 text-indigo-600 rounded-md mb-2">
                        {course.category}
                      </span>
                      <h3 className="text-lg font-bold text-slate-900">{course.title}</h3>
                    </div>
                    {prog.isCompleted && (
                       <Award className="h-6 w-6 text-green-500" title="Completed" />
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-500">Progress</span>
                        <span className="font-medium text-slate-900">{percent}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2">
                        <div 
                          className="bg-indigo-600 h-2 rounded-full transition-all duration-500" 
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Link 
                        to={`/learn/${course.id}`} 
                        className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
                      >
                        <PlayCircle className="h-4 w-4" />
                        {prog.isCompleted ? 'Review Course' : percent > 0 ? 'Continue' : 'Start Learning'}
                      </Link>
                      
                      {prog.isCompleted && (
                         <Link 
                           to={`/certificate/${course.id}`}
                           className="px-4 py-2 border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50"
                         >
                           Certificate
                         </Link>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};