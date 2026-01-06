import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/mockDatabase';
import { Course } from '../types';
import { ArrowRight, BookOpen, Code, Award } from 'lucide-react';

export const Home: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);

  useEffect(() => {
    api.getCourses().then(setCourses);
  }, []);

  return (
    <div className="bg-white">
      {/* Hero */}
      <div className="relative isolate overflow-hidden bg-gradient-to-b from-indigo-100/20">
        <div className="mx-auto max-w-7xl pb-24 pt-10 sm:pb-32 lg:grid lg:grid-cols-2 lg:gap-x-8 lg:px-8 lg:py-40">
          <div className="px-6 lg:px-0 lg:pt-4">
            <div className="mx-auto max-w-2xl">
              <div className="max-w-lg">
                <h1 className="mt-10 text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
                  Unlock Your Potential with Future Skills
                </h1>
                <p className="mt-6 text-lg leading-8 text-slate-600">
                  A youth-focused platform to master coding, design, and business skills. Get certified and ready for the modern workforce.
                </p>
                <div className="mt-10 flex items-center gap-x-6">
                  <Link
                    to="/signup"
                    className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                  >
                    Start Learning Now
                  </Link>
                  <Link to="/courses" className="text-sm font-semibold leading-6 text-slate-900">
                    View Courses <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-20 sm:mt-24 md:mx-auto md:max-w-2xl lg:mx-0 lg:mt-0 lg:w-screen">
             <div className="bg-slate-900 p-8 rounded-l-3xl shadow-2xl h-full flex items-center justify-center">
                 <Code className="h-48 w-48 text-indigo-500 opacity-50" />
             </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-24 sm:py-32 bg-slate-50">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="mx-auto max-w-2xl lg:text-center">
            <h2 className="text-base font-semibold leading-7 text-indigo-600">Why SkillBridge?</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Everything you need to grow
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
            <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-3">
               <div className="flex flex-col items-start">
                  <div className="rounded-lg bg-indigo-600 p-2 ring-1 ring-slate-900/10">
                    <BookOpen className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  <dt className="mt-4 font-semibold text-slate-900">Interactive Courses</dt>
                  <dd className="mt-2 leading-7 text-slate-600">Engage with quizzes, coding challenges, and video tutorials.</dd>
               </div>
               <div className="flex flex-col items-start">
                  <div className="rounded-lg bg-indigo-600 p-2 ring-1 ring-slate-900/10">
                    <Code className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  <dt className="mt-4 font-semibold text-slate-900">Practical Projects</dt>
                  <dd className="mt-2 leading-7 text-slate-600">Build real-world projects to build your portfolio.</dd>
               </div>
               <div className="flex flex-col items-start">
                  <div className="rounded-lg bg-indigo-600 p-2 ring-1 ring-slate-900/10">
                    <Award className="h-6 w-6 text-white" aria-hidden="true" />
                  </div>
                  <dt className="mt-4 font-semibold text-slate-900">Certified Skills</dt>
                  <dd className="mt-2 leading-7 text-slate-600">Earn verified certificates upon completion to show employers.</dd>
               </div>
            </dl>
          </div>
        </div>
      </div>
      
      {/* Course List Preview */}
      <div className="py-12 bg-white">
          <div className="mx-auto max-w-7xl px-6 lg:px-8">
              <h2 className="text-2xl font-bold mb-6">Popular Courses</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {courses.slice(0, 3).map(course => (
                      <div key={course.id} className="border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all">
                          <img src={course.thumbnail} alt={course.title} className="w-full h-48 object-cover" />
                          <div className="p-6">
                              <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide">{course.category}</span>
                              <h3 className="mt-2 text-xl font-semibold text-slate-900">{course.title}</h3>
                              <p className="mt-2 text-slate-500 line-clamp-2">{course.description}</p>
                              <Link to="/courses" className="mt-4 inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-500">
                                  Learn more <ArrowRight className="ml-1 h-4 w-4" />
                              </Link>
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </div>
    </div>
  );
};