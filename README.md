# Crisp

An intelligent interview platform that leverages artificial intelligence to conduct technical interviews, evaluate candidate responses, and provide comprehensive feedback.

## Core Functionality

### Candidate Experience
- Resume parsing for PDF and DOCX formats with automatic information extraction
- Adaptive interview process with AI-generated questions of progressive difficulty
- Real-time evaluation with immediate scoring and feedback
- Session persistence to resume interrupted interviews

### Interviewer Tools
- Centralized dashboard for candidate score analysis
- Complete interview transcripts with AI-generated summaries
- Search and filtering capabilities for efficient candidate review

## Technical Architecture

### Frontend Components
- React 18 with TypeScript
- Redux Toolkit for state management
- Redux Persist for local data persistence
- Ant Design for UI components
- Vite for build optimization

### Backend Services
- Node.js with Express framework
- MongoDB for data storage
- RESTful API architecture

### Artificial Intelligence
- Hugging Face Inference API
- Mistral-7B-Instruct-v0.3 model for question generation and evaluation
- Natural language processing for resume analysis

### Development Tools
- TypeScript for type safety
- Jest for testing
- ESLint for code quality
- Prettier for code formatting

## System Workflow

1. Candidate uploads resume (PDF/DOCX)
2. System extracts and displays candidate information
3. Candidate verifies information and starts interview
4. AI generates 6 questions with increasing difficulty:
   - 2 foundational questions (20 seconds each)
   - 2 intermediate questions (60 seconds each)
   - 2 advanced questions (120 seconds each)
5. Real-time answer evaluation with objective scoring
6. Comprehensive performance summary generation

## Data Management

### Candidate Information
- Personal details (name, email, phone)
- Resume content storage
- Interview status tracking
- Performance scores and feedback

### Interview Structure
- Dynamic question generation
- Time-based response collection
- AI-powered answer evaluation
- Final assessment compilation

## User Interface

### Interviewee View
- Resume upload and parsing
- Profile verification
- Question display with timer
- Answer submission
- Results presentation

### Interviewer Dashboard
- Candidate list with sorting capabilities
- Detailed candidate profiles
- Interview transcripts
- Performance analytics

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/node-%3E%3D14.0.0-blue.svg)](https://nodejs.org/)
[![MongoDB](https://img.shields.io/badge/mongodb-%3E%3D4.0-blue.svg)](https://www.mongodb.com/)

An intelligent interview platform that leverages artificial intelligence to conduct technical interviews, evaluate candidate responses, and provide comprehensive feedback. Built with React, Node.js, and MongoDB.

## Executive Summary

Crisp is a cutting-edge solution designed to streamline the technical interview process. This platform combines advanced natural language processing with intuitive user interfaces to deliver an efficient and objective candidate evaluation system. The solution addresses key challenges in traditional interviewing by providing consistent evaluation criteria, reducing human bias, and automating repetitive tasks.

## Key Features

### For Candidates
- Smart resume parsing for automatic information extraction from PDF or DOCX formats
- Adaptive interview process with AI-generated questions of progressive difficulty
- Real-time evaluation with immediate feedback and scoring
- Session persistence to resume interrupted interviews seamlessly

### For Interviewers and Hiring Managers
- Centralized dashboard for candidate score analysis and performance metrics
- Comprehensive insights with complete interview transcripts and AI-generated summaries
- Advanced search and filtering capabilities for efficient candidate navigation
- Data-driven decision making with objective evaluation criteria

## Technology Stack

### Frontend
- React 18 with TypeScript for robust application development
- Redux Toolkit for predictable state management
- Ant Design for professional UI components
- Vite for optimized development and building processes
- Hugging Face Inference API for advanced AI services

### Backend
- Node.js with Express.js for scalable server-side operations
- MongoDB with Mongoose for reliable data persistence
- RESTful API architecture for seamless frontend integration
- Environment-based configuration for secure deployment

### Artificial Intelligence
- Mistral-7B-Instruct-v0.3 model for question generation and answer evaluation
- Advanced natural language processing for resume parsing and text analysis

## System Requirements

- Node.js (version 14 or higher)
- MongoDB (version 4.0 or higher)
- Hugging Face account for API access
- Modern web browser for frontend access

## Installation and Setup

### Repository Cloning

```bash
git clone https://github.com/your-username/ai-interview-assistant.git
cd ai-interview-assistant
```

### Environment Configuration

Create a `.env` file in the root directory:

```env
VITE_HUGGINGFACE_API_KEY=your_huggingface_api_key_here
```

Create a `.env` file in the `backend` directory:

```env
MONGODB_URI=mongodb://localhost:27017/ai-interview
PORT=5000
```

### Dependency Installation

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

### Application Execution

```bash
# Start backend server
cd backend
npm run dev

# In a new terminal, start frontend development server
cd ..
npm run dev
```

Application access points:
- Frontend Interface: `http://localhost:5173`
- Backend API: `http://localhost:5000`

## Quality Assurance

### Frontend Testing
```bash
npm test
```

### Backend Testing
```bash
cd backend
npm test
```

## System Architecture

```
ai-interview-assistant/
├── src/                    # Frontend source code
│   ├── components/         # React components
│   ├── store/              # Redux store configuration
│   ├── types/              # TypeScript types
│   ├── utils/              # Utility functions
│   └── App.tsx             # Main application component
├── backend/                # Backend source code
│   ├── src/                # Backend source code
│   │   ├── controllers/     # Route controllers
│   │   ├── models/          # Database models
│   │   ├── routes/          # API routes
│   │   └── server.js        # Main server file
│   └── package.json        # Backend dependencies
└── README.md               # This file
```

## API Documentation

### Candidate Management
- `GET /api/candidates` - Retrieve all candidates in the system
- `GET /api/candidates/:id` - Retrieve specific candidate information
- `POST /api/candidates` - Create new candidate profile
- `PUT /api/candidates/:id` - Update existing candidate information
- `DELETE /api/candidates/:id` - Remove candidate from system

### Interview Operations
- `GET /api/interviews/:candidateId` - Access detailed interview information
- `POST /api/interviews/questions` - Configure interview questions
- `PUT /api/interviews/question` - Update candidate responses
- `PUT /api/interviews/state` - Modify interview process state

## Interview Process Workflow

1. Resume Submission: Candidates upload PDF or DOCX formatted resumes
2. Information Verification: System-extracted data is reviewed and confirmed
3. Adaptive Questioning: Six questions with increasing difficulty levels:
   - Two foundational questions (20 seconds each)
   - Two intermediate questions (60 seconds each)
   - Two advanced questions (120 seconds each)
4. AI-Powered Evaluation: Real-time answer assessment with objective scoring
5. Comprehensive Summary: Detailed performance analysis and recommendations

## Development Operations

### Production Build Process

Frontend:
```bash
npm run build
```

Backend:
Deploy the backend directory to your preferred Node.js hosting platform.

### Code Quality Standards

- TypeScript implementation for type safety and error prevention
- ESLint integration for code linting and consistency
- Prettier configuration for standardized code formatting
- Jest framework for comprehensive testing coverage

## Deployment Strategy

### GitHub and Vercel Deployment Process

1. Repository Publication:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/your-username/ai-interview-assistant.git
   git push -u origin main
   ```

2. Vercel Platform Deployment:
   - Import your GitHub repository in Vercel dashboard
   - Configure build settings:
     - Build Command: `npm run build`
     - Output Directory: `dist`
   - Set environment variables in Vercel configuration panel

## Strategic Roadmap

- User authentication and role-based access control implementation
- Video interview capabilities with advanced analytics
- Comprehensive reporting dashboards with data visualization
- Multi-language support for global accessibility
- Integration with leading human resources platforms
- Enhanced AI models for improved evaluation accuracy

## Contribution Guidelines

We welcome contributions from the development community:

1. Fork the repository to your GitHub account
2. Create a feature branch for your specific contribution
3. Commit your changes with descriptive messages
4. Push to your feature branch
5. Submit a comprehensive pull request

## Licensing Information

This project is distributed under the MIT License. Please refer to the LICENSE file for complete licensing terms and conditions.

## Acknowledgments

- Recognition to Hugging Face for providing advanced AI model capabilities
- Inspiration from contemporary technical interview methodologies
- Development依托于开源技术栈和工具生态系统