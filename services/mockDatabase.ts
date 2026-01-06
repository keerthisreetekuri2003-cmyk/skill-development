import { Course, CourseCategory, Enrollment, Progress, User } from '../types';

// Initial Mock Data
const COURSES: Course[] = [
  {
    id: 'c1',
    title: 'HTML & CSS Fundamentals',
    description: 'Master the building blocks of the web. Create responsive and beautiful layouts.',
    category: CourseCategory.PROGRAMMING,
    thumbnail: 'https://picsum.photos/seed/html/400/250',
    modules: [
      {
        id: 'm1-1',
        title: 'Introduction to HTML',
        type: 'text',
        content: '# Welcome to HTML\nHTML stands for HyperText Markup Language. It is the standard markup language for documents designed to be displayed in a web browser.'
      },
      {
        id: 'm1-2',
        title: 'CSS Styling Basics',
        type: 'video',
        content: 'Learn how to style your HTML elements.',
        videoUrl: 'https://www.youtube.com/embed/1Rs2ND1ryYc' // Placeholder
      },
      {
        id: 'm1-quiz',
        title: 'Final Assessment',
        type: 'quiz',
        content: 'Test your knowledge',
        quizData: [
          { id: 1, question: 'What does HTML stand for?', options: ['HyperText Markup Language', 'HighText Machine Language', 'HyperLoop Machine Language'], correctAnswer: 0 },
          { id: 2, question: 'Which tag is used for the largest heading?', options: ['<head>', '<h6>', '<h1>'], correctAnswer: 2 }
        ]
      }
    ]
  },
  {
    id: 'c2',
    title: 'JavaScript Basics',
    description: 'Learn the logic behind web applications. Variables, loops, functions, and DOM manipulation.',
    category: CourseCategory.PROGRAMMING,
    thumbnail: 'https://picsum.photos/seed/js/400/250',
    modules: [
      { id: 'm2-1', title: 'Variables & Data Types', type: 'text', content: 'JavaScript variables are containers for storing data values.' },
      { 
        id: 'm2-quiz', 
        title: 'JS Core Quiz', 
        type: 'quiz', 
        content: 'Quiz',
        quizData: [
          { id: 1, question: 'Inside which HTML element do we put the JavaScript?', options: ['<javascript>', '<script>', '<js>'], correctAnswer: 1 },
          { id: 2, question: 'How do you create a function in JavaScript?', options: ['function:myFunction()', 'function myFunction()', 'function = myFunction()'], correctAnswer: 1 }
        ]
      }
    ]
  },
  {
    id: 'c3',
    title: 'React Fundamentals',
    description: 'Build modern SPAs with React. Hooks, Components, and State Management.',
    category: CourseCategory.PROGRAMMING,
    thumbnail: 'https://picsum.photos/seed/react/400/250',
    modules: [
       { id: 'm3-1', title: 'Components', type: 'text', content: 'React components are small, reusable pieces of code that return a React element to be rendered to the page.' },
       { 
        id: 'm3-quiz', 
        title: 'React Skills Check', 
        type: 'quiz', 
        content: 'Quiz',
        quizData: [
          { id: 1, question: 'What is a Hook?', options: ['A fishing tool', 'A special function to use state', 'A class component'], correctAnswer: 1 },
        ]
      }
    ]
  }
];

// LocalStorage Keys
const KEYS = {
  USERS: 'sb_users',
  SESSION: 'sb_session',
  ENROLLMENTS: 'sb_enrollments',
  PROGRESS: 'sb_progress'
};

// Helper to simulate network delay
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const api = {
  // Auth
  login: async (email: string, password: string): Promise<User> => {
    await delay(500);
    const usersStr = localStorage.getItem(KEYS.USERS);
    const users: User[] = usersStr ? JSON.parse(usersStr) : [];
    
    // For demo, if user doesn't exist, we auto-register if it looks valid, 
    // or check against stored users. 
    // Simplified: "admin@test.com" is admin.
    
    const foundUser = users.find(u => u.email === email);
    if (foundUser) {
      // In a real app, check password hash
      return foundUser;
    }
    
    // Auto-create for demo convenience if not found
    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name: email.split('@')[0],
      role: email.includes('admin') ? 'admin' : 'student'
    };
    users.push(newUser);
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
    return newUser;
  },

  logout: () => {
    localStorage.removeItem(KEYS.SESSION);
  },

  // Courses
  getCourses: async (): Promise<Course[]> => {
    await delay(300);
    return COURSES;
  },

  getCourse: async (id: string): Promise<Course | undefined> => {
    await delay(200);
    return COURSES.find(c => c.id === id);
  },

  // Enrollments
  enroll: async (userId: string, courseId: string) => {
    await delay(300);
    const enrollments: Enrollment[] = JSON.parse(localStorage.getItem(KEYS.ENROLLMENTS) || '[]');
    if (!enrollments.find(e => e.userId === userId && e.courseId === courseId)) {
      enrollments.push({ userId, courseId, enrolledAt: new Date().toISOString() });
      localStorage.setItem(KEYS.ENROLLMENTS, JSON.stringify(enrollments));
    }
    // Initialize progress
    const allProgress: Progress[] = JSON.parse(localStorage.getItem(KEYS.PROGRESS) || '[]');
    if (!allProgress.find(p => p.courseId === courseId)) { // naive check (should check user too)
       // simplified: we store progress with a composite key in localstorage for this demo or just filter
    }
  },

  getMyEnrollments: async (userId: string): Promise<Enrollment[]> => {
    const enrollments: Enrollment[] = JSON.parse(localStorage.getItem(KEYS.ENROLLMENTS) || '[]');
    return enrollments.filter(e => e.userId === userId);
  },

  // Progress
  getProgress: async (userId: string, courseId: string): Promise<Progress> => {
    const all: Record<string, Progress> = JSON.parse(localStorage.getItem(KEYS.PROGRESS) || '{}');
    const key = `${userId}_${courseId}`;
    return all[key] || { courseId, completedModuleIds: [], quizScores: {}, isCompleted: false };
  },

  updateProgress: async (userId: string, courseId: string, progress: Progress) => {
    const all: Record<string, Progress> = JSON.parse(localStorage.getItem(KEYS.PROGRESS) || '{}');
    const key = `${userId}_${courseId}`;
    
    // Check completion logic
    const course = COURSES.find(c => c.id === courseId);
    if (course) {
        const totalModules = course.modules.length;
        const completedCount = progress.completedModuleIds.length;
        if (totalModules === completedCount && !progress.isCompleted) {
            progress.isCompleted = true;
            progress.completionDate = new Date().toISOString();
        }
    }
    
    all[key] = progress;
    localStorage.setItem(KEYS.PROGRESS, JSON.stringify(all));
  }
};