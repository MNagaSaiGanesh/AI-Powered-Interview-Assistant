const express = require('express');
const cors = require('cors');
require('dotenv').config();

// In-memory storage for demonstration
let candidates = [];
let interviews = [];

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Utility function to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Backend server is running' });
});

// Candidates API
app.get('/api/candidates', (req, res) => {
  res.json(candidates);
});

app.get('/api/candidates/:id', (req, res) => {
  const candidate = candidates.find(c => c.id === req.params.id);
  if (!candidate) {
    return res.status(404).json({ message: 'Candidate not found' });
  }
  res.json(candidate);
});

app.post('/api/candidates', (req, res) => {
  const candidate = {
    id: generateId(),
    ...req.body,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  candidates.push(candidate);
  
  // Create associated interview
  const interview = {
    candidateId: candidate.id,
    questions: [],
    currentQuestionIndex: 0,
    timeRemaining: 0,
    isPaused: false,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  
  interviews.push(interview);
  
  res.status(201).json(candidate);
});

app.put('/api/candidates/:id', (req, res) => {
  const index = candidates.findIndex(c => c.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ message: 'Candidate not found' });
  }
  
  candidates[index] = {
    ...candidates[index],
    ...req.body,
    updatedAt: new Date()
  };
  
  res.json(candidates[index]);
});

app.delete('/api/candidates/:id', (req, res) => {
  const candidateIndex = candidates.findIndex(c => c.id === req.params.id);
  if (candidateIndex === -1) {
    return res.status(404).json({ message: 'Candidate not found' });
  }
  
  // Delete associated interview
  interviews = interviews.filter(i => i.candidateId !== req.params.id);
  
  // Delete candidate
  candidates.splice(candidateIndex, 1);
  
  res.json({ message: 'Candidate deleted' });
});

// Interviews API
app.get('/api/interviews/:candidateId', (req, res) => {
  const interview = interviews.find(i => i.candidateId === req.params.candidateId);
  if (!interview) {
    return res.status(404).json({ message: 'Interview not found' });
  }
  res.json(interview);
});

app.post('/api/interviews/questions', (req, res) => {
  const { candidateId, questions } = req.body;
  
  const interviewIndex = interviews.findIndex(i => i.candidateId === candidateId);
  if (interviewIndex === -1) {
    return res.status(404).json({ message: 'Interview not found' });
  }
  
  // Update interview with new questions
  interviews[interviewIndex] = {
    ...interviews[interviewIndex],
    questions: questions,
    currentQuestionIndex: 0,
    updatedAt: new Date()
  };
  
  res.json(interviews[interviewIndex]);
});

app.put('/api/interviews/question', (req, res) => {
  const { candidateId, questionIndex, updates } = req.body;
  
  const interviewIndex = interviews.findIndex(i => i.candidateId === candidateId);
  if (interviewIndex === -1) {
    return res.status(404).json({ message: 'Interview not found' });
  }
  
  if (questionIndex >= interviews[interviewIndex].questions.length) {
    return res.status(400).json({ message: 'Invalid question index' });
  }
  
  // Update the question
  interviews[interviewIndex].questions[questionIndex] = {
    ...interviews[interviewIndex].questions[questionIndex],
    ...updates
  };
  
  interviews[interviewIndex].updatedAt = new Date();
  
  res.json(interviews[interviewIndex].questions[questionIndex]);
});

app.put('/api/interviews/state', (req, res) => {
  const { candidateId, updates } = req.body;
  
  const interviewIndex = interviews.findIndex(i => i.candidateId === candidateId);
  if (interviewIndex === -1) {
    return res.status(404).json({ message: 'Interview not found' });
  }
  
  interviews[interviewIndex] = {
    ...interviews[interviewIndex],
    ...updates,
    updatedAt: new Date()
  };
  
  res.json(interviews[interviewIndex]);
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log('Using in-memory storage for demonstration purposes');
  console.log('For production, please set up MongoDB and use the main server.js');
});