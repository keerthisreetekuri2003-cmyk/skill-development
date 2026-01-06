export enum CourseCategory {
  PROGRAMMING = 'Programming',
  DESIGN = 'Design',
  BUSINESS = 'Business'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number; // index
}

export interface Module {
  id: string;
  title: string;
  content: string; // Markdown or HTML
  type: 'video' | 'text' | 'quiz';
  videoUrl?: string; // Placeholder for video
  quizData?: QuizQuestion[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: CourseCategory;
  thumbnail: string;
  modules: Module[];
}

export interface Progress {
  courseId: string;
  completedModuleIds: string[];
  quizScores: Record<string, number>; // moduleId -> score
  isCompleted: boolean;
  completionDate?: string;
}

export interface Enrollment {
  userId: string;
  courseId: string;
  enrolledAt: string;
}