// import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider } from 'react-redux';
import { store } from '../store';
import IntervieweeView from './IntervieweeView';

// Mock the resume parser and AI service
jest.mock('../utils/resumeParser', () => ({
  parseResume: jest.fn().mockResolvedValue({ name: 'John Doe', email: 'john@example.com', phone: '123-456-7890' })
}));

jest.mock('../utils/aiService', () => ({
  generateQuestions: jest.fn().mockResolvedValue([
    { id: '1', text: 'Test question 1', difficulty: 'easy', timeLimit: 20 },
    { id: '2', text: 'Test question 2', difficulty: 'medium', timeLimit: 60 }
  ]),
  evaluateAnswer: jest.fn().mockResolvedValue({ score: 80, feedback: 'Good answer' })
}));

describe('IntervieweeView', () => {
  it('renders upload resume section initially', () => {
    render(
      <Provider store={store}>
        <IntervieweeView />
      </Provider>
    );
    
    expect(screen.getByText('Upload Resume')).toBeInTheDocument();
    expect(screen.getByText('Please upload your resume to begin the interview process.')).toBeInTheDocument();
  });
});