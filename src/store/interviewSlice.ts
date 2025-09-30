import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Candidate, InterviewState, Question } from '../types';

const initialState: InterviewState = {
  currentCandidateId: null,
  candidates: {},
  questions: {},
  currentQuestionIndex: 0,
  startTime: null,
  endTime: null,
  timeRemaining: 0,
  isPaused: false,
};

export const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    setCurrentCandidate: (state, action: PayloadAction<string | null>) => {
      state.currentCandidateId = action.payload;
    },
    addCandidate: (state, action: PayloadAction<Candidate>) => {
      const candidate = action.payload;
      state.candidates[candidate.id] = candidate;
    },
    updateCandidate: (state, action: PayloadAction<{ id: string; updates: Partial<Candidate> }>) => {
      const { id, updates } = action.payload;
      if (state.candidates[id]) {
        state.candidates[id] = { ...state.candidates[id], ...updates, updatedAt: new Date() };
      }
    },
    setQuestions: (state, action: PayloadAction<{ candidateId: string; questions: Question[] }>) => {
      const { candidateId, questions } = action.payload;
      state.questions[candidateId] = questions;
    },
    updateQuestion: (state, action: PayloadAction<{ 
      candidateId: string; 
      questionIndex: number; 
      updates: Partial<Question> 
    }>) => {
      const { candidateId, questionIndex, updates } = action.payload;
      if (state.questions[candidateId] && state.questions[candidateId][questionIndex]) {
        state.questions[candidateId][questionIndex] = { 
          ...state.questions[candidateId][questionIndex], 
          ...updates 
        };
      }
    },
    setCurrentQuestionIndex: (state, action: PayloadAction<number>) => {
      state.currentQuestionIndex = action.payload;
    },
    setStartTime: (state, action: PayloadAction<Date>) => {
      state.startTime = action.payload;
    },
    setEndTime: (state, action: PayloadAction<Date>) => {
      state.endTime = action.payload;
    },
    setTimeRemaining: (state, action: PayloadAction<number>) => {
      state.timeRemaining = action.payload;
    },
    setIsPaused: (state, action: PayloadAction<boolean>) => {
      state.isPaused = action.payload;
    },
    resetInterview: (state) => {
      state.currentQuestionIndex = 0;
      state.startTime = null;
      state.endTime = null;
      state.timeRemaining = 0;
      state.isPaused = false;
    }
  },
});

export const { 
  setCurrentCandidate,
  addCandidate,
  updateCandidate,
  setQuestions,
  updateQuestion,
  setCurrentQuestionIndex,
  setStartTime,
  setEndTime,
  setTimeRemaining,
  setIsPaused,
  resetInterview
} = interviewSlice.actions;

export default interviewSlice.reducer;