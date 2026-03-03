
export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  targetExam?: string;
}

export interface JobNotification {
  id: string;
  title: string;
  department: string;
  lastDate: string;
  eligibility: string;
  salary: string;
  link: string;
  postedOn: string;
  category: string;
  urgency: string;
  vacancies?: string;
  qualification?: string;
}

export interface VideoLesson {
  id: string;
  title: string;
  thumbnail: string;
  duration: string;
  category: string;
  youtubeId: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface StudyPlan {
  day: number;
  topic: string;
  duration: string;
  tasks: string[];
}

export interface UserProgress {
  quizHistory: {
    date: string;
    score: number;
    total: number;
    category: string;
    timeTaken: string; // Added field for timing
  }[];
}