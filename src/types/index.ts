export interface Candidate {
  id: string;
  name: string;
  email: string;
  phone: string;
  resume?: string; // Store resume content as base64 or text
  score?: number;
  summary?: string;
  status: 'pending' | 'in-progress' | 'completed';
  createdAt: Date;
  updatedAt: Date;
}

export interface Question {
  id: string;
  text: string;
  difficulty: 'easy' | 'medium' | 'hard';
  timeLimit: number; // in seconds
  expectedAnswer?: string; // Expected answer for comparison
  candidateAnswer?: string;
  aiScore?: number;
  aiFeedback?: string;
}

export interface InterviewState {
  currentCandidateId: string | null;
  candidates: Record<string, Candidate>;
  questions: Record<string, Question[]>;
  currentQuestionIndex: number;
  startTime: Date | null;
  endTime: Date | null;
  timeRemaining: number; // in seconds
  isPaused: boolean;
}

export interface RootState {
  interview: InterviewState;
}