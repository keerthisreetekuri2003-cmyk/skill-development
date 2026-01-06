import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom'; // We will use HashRouter, but imports are same
import { useAuth } from '../context/AuthContext';
import { BookOpen, LogOut, User as UserIcon, Award } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (location.pathname === '/certificate') return null; // Hide nav on print view

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <div className="bg-indigo-600 p-1.5 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="font-bold text-xl text-slate-800 tracking-tight">SkillBridge</span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link to="/courses" className="text-slate-600 hover:text-indigo-600 font-medium text-sm">Courses</Link>
                <Link to="/dashboard" className="text-slate-600 hover:text-indigo-600 font-medium text-sm">Dashboard</Link>
                
                <div className="h-8 w-px bg-slate-200 mx-2"></div>
                
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-slate-700 hidden sm:block">Hi, {user.name}</span>
                  <button 
                    onClick={handleLogout}
                    className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-slate-600 hover:text-indigo-600 font-medium text-sm">Log in</Link>
                <Link to="/signup" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};