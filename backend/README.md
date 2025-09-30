# Crisp Backend

This is the backend API for the Crisp application, built with Node.js, Express, and MongoDB.

## Features

- RESTful API for candidate and interview management
- MongoDB database integration
- CORS support for frontend communication
- Environment-based configuration

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- dotenv for environment configuration
- cors for cross-origin resource sharing

## API Endpoints

### Candidates

- `GET /api/candidates` - Get all candidates
- `GET /api/candidates/:id` - Get candidate by ID
- `POST /api/candidates` - Create new candidate
- `PUT /api/candidates/:id` - Update candidate
- `DELETE /api/candidates/:id` - Delete candidate

### Interviews

- `GET /api/interviews/:candidateId` - Get interview by candidate ID
- `POST /api/interviews/questions` - Set interview questions
- `PUT /api/interviews/question` - Update a specific question
- `PUT /api/interviews/state` - Update interview state

## Data Models

### Candidate

```javascript
{
  id: String,
  name: String,
  email: String,
  phone: String,
  resume: String, // Optional resume content
  score: Number, // Optional final score
  summary: String, // Optional interview summary
  status: String, // 'pending', 'in-progress', or 'completed'
  createdAt: Date,
  updatedAt: Date
}
```

### Question

```javascript
{
  id: String,
  text: String,
  difficulty: String, // 'easy', 'medium', or 'hard'
  timeLimit: Number, // Time limit in seconds
  candidateAnswer: String, // Optional candidate's answer
  aiScore: Number, // Optional AI-generated score
  aiFeedback: String // Optional AI-generated feedback
}
```

### Interview

```javascript
{
  candidateId: String, // Reference to Candidate
  questions: [ObjectId], // References to Question documents
  currentQuestionIndex: Number,
  startTime: Date,
  endTime: Date,
  timeRemaining: Number,
  isPaused: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Make sure MongoDB is running on your system

3. Configure environment variables in `.env` file

4. Start the development server:
   ```bash
   npm run dev
   ```

The API will be available at `http://localhost:5000`.