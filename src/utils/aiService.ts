import type { Question } from "../types";
import hf from './openaiConfig';

// Using Mistral-7B-Instruct-v0.3 model for question generation and answer evaluation
const MODEL_NAME = "mistralai/Mistral-7B-Instruct-v0.3";

export const generateQuestions = async (): Promise<Question[]> => {
  try {
    const prompt = `You are an expert technical interviewer for full-stack React/Node.js positions. Generate 6 UNIQUE interview questions: 2 easy (20 seconds each), 2 medium (60 seconds each), and 2 hard (120 seconds each).

IMPORTANT: Each question MUST be completely different from the others. Do not repeat similar concepts or phrasing. Focus on diverse topics within React and Node.js.

For each question, also provide an expected answer that demonstrates a comprehensive understanding of the topic.

Return ONLY a JSON array of question objects with id, text, difficulty, timeLimit, and expectedAnswer properties. No other text. Example format: [{"id":"1","text":"Question text","difficulty":"easy","timeLimit":20,"expectedAnswer":"Expected answer text"}]

Generate 6 UNIQUE React/Node.js interview questions for a full-stack developer position. Ensure variety in topics and difficulty levels.`;

    const response = await hf.textGeneration({
      model: MODEL_NAME,
      inputs: prompt,
      parameters: {
        max_new_tokens: 1000,
        temperature: 0.8, // Increased temperature for more diverse outputs
        top_p: 0.9,
        do_sample: true
      }
    });
    
    const responseText = response.generated_text || '';
    
    // Clean the response text to extract JSON
    let cleanResponse = responseText.trim();
    
    // Extract JSON from the response (Mistral often includes explanatory text)
    const jsonStart = cleanResponse.indexOf('[');
    const jsonEnd = cleanResponse.lastIndexOf(']');
    
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      cleanResponse = cleanResponse.substring(jsonStart, jsonEnd + 1);
    }
    
    // Try to parse the response as JSON
    try {
      const questions = JSON.parse(cleanResponse);
      // Validate that we have the expected structure
      if (Array.isArray(questions) && questions.length === 6) {
        // Ensure all questions are unique
        const uniqueQuestions = questions.filter((q, index, self) => 
          index === self.findIndex(q2 => q2.text === q.text)
        );
        
        // If we have duplicates, generate new IDs to ensure uniqueness
        const questionsWithUniqueIds = uniqueQuestions.map((q, index) => ({
          ...q,
          id: (index + 1).toString()
        }));
        
        // If we still have 6 questions, return them
        if (questionsWithUniqueIds.length === 6) {
          return questionsWithUniqueIds;
        }
        
        // If we have fewer than 6 questions, pad with fallback questions
        const fallbackQuestions: Question[] = [
          {
            id: '7',
            text: 'Explain the concept of middleware in Express.js and provide examples of when you would use it.',
            difficulty: 'medium',
            timeLimit: 60,
            expectedAnswer: 'Middleware in Express.js are functions that have access to the request object (req), the response object (res), and the next middleware function in the application’s request-response cycle. They can execute any code, make changes to the request and response objects, end the request-response cycle, or call the next middleware. Examples include authentication middleware to verify user credentials, logging middleware to log requests, error handling middleware to catch and process errors, and body parsing middleware to parse request bodies.'
          },
          {
            id: '8',
            text: 'How do you handle authentication and authorization in a React/Node.js application?',
            difficulty: 'hard',
            timeLimit: 120,
            expectedAnswer: 'Authentication in a React/Node.js application is typically handled using JWT (JSON Web Tokens) or sessions. On the frontend, React stores the token in localStorage or cookies and includes it in the Authorization header for API requests. On the backend, Node.js verifies the token using middleware. Authorization is implemented by checking user roles/permissions before allowing access to specific routes or resources. Additional security measures include using HTTPS, implementing rate limiting, validating input, and protecting against CSRF attacks.'
          },
          {
            id: '9',
            text: 'What are the differences between relational and non-relational databases? When would you choose each?',
            difficulty: 'medium',
            timeLimit: 60,
            expectedAnswer: 'Relational databases (SQL) store data in tables with predefined schemas and use structured query language for operations. They support ACID properties and complex joins. Non-relational databases (NoSQL) store data in various formats like documents, key-value pairs, or graphs with flexible schemas. They scale horizontally and are optimized for specific data models. Choose relational databases for complex queries, strong consistency, and structured data. Choose NoSQL for scalability, flexibility, and specific data models like documents or graphs.'
          },
          {
            id: '10',
            text: 'Explain the Virtual DOM in React and how it improves performance.',
            difficulty: 'easy',
            timeLimit: 20,
            expectedAnswer: 'The Virtual DOM is a lightweight JavaScript representation of the actual DOM. When state changes in a React component, React creates a new Virtual DOM tree and compares it with the previous one (diffing). Only the changed elements are updated in the real DOM, minimizing expensive DOM operations. This approach improves performance by reducing direct DOM manipulations, which are slower than JavaScript operations.'
          }
        ];
        
        // Combine unique questions with fallbacks to get 6 total
        const combinedQuestions = [...questionsWithUniqueIds];
        while (combinedQuestions.length < 6 && fallbackQuestions.length > 0) {
          combinedQuestions.push(fallbackQuestions.shift()!);
        }
        
        return combinedQuestions.slice(0, 6);
      } else {
        throw new Error('Invalid question format');
      }
    } catch (parseError) {
      // If parsing fails, fall back to predefined questions
      console.warn('Failed to parse Hugging Face response, using fallback questions:', parseError);
      return [
        {
          id: '1',
          text: 'What is React and why is it used?',
          difficulty: 'easy',
          timeLimit: 20,
          expectedAnswer: 'React is a JavaScript library for building user interfaces, particularly single-page applications. It allows developers to create reusable UI components and manage application state efficiently. React uses a virtual DOM to optimize rendering performance and provides a declarative approach to building UIs, making code more predictable and easier to debug.'
        },
        {
          id: '2',
          text: 'Explain the concept of state and props in React.',
          difficulty: 'easy',
          timeLimit: 20,
          expectedAnswer: 'Props (short for properties) are read-only inputs passed from parent to child components, enabling data flow down the component tree. State is mutable data managed within a component that can change over time and triggers re-renders when updated. State is initialized in the constructor or using useState hook and updated via setState or set function. While props enable communication between components, state manages data that changes within a component.'
        },
        {
          id: '3',
          text: 'How do you handle forms in React?',
          difficulty: 'medium',
          timeLimit: 60,
          expectedAnswer: 'In React, forms are handled using controlled components where form data is managed by the component\'s state. Each input element has a value prop tied to state and an onChange handler to update state. For complex forms, libraries like Formik or React Hook Form provide validation, error handling, and simplified syntax. Uncontrolled components use refs to access form values directly, but controlled components are preferred for better control and validation.'
        },
        {
          id: '4',
          text: 'Explain the differences between useState and useReducer hooks.',
          difficulty: 'medium',
          timeLimit: 60,
          expectedAnswer: 'useState is simpler and suitable for basic state management with primitive values or simple objects. It returns the current state and a setter function. useReducer is better for complex state logic involving multiple sub-values or when the next state depends on the previous one. It accepts a reducer function and initial state, returning the current state and a dispatch function. useReducer is preferred for state objects with complex update logic and when components need to update state in multiple ways.'
        },
        {
          id: '5',
          text: 'How would you optimize performance in a React application?',
          difficulty: 'hard',
          timeLimit: 120,
          expectedAnswer: 'React performance optimization involves several techniques: 1) Use React.memo to prevent unnecessary re-renders of components, 2) Implement useMemo and useCallback hooks to memoize expensive calculations and functions, 3) Code splitting with React.lazy and Suspense to load components on demand, 4) Virtualize long lists with libraries like react-window, 5) Optimize bundle size by removing unused dependencies, 6) Use production builds, 7) Implement proper key props in lists, 8) Avoid inline object/function creation in render methods, 9) Use React Profiler to identify bottlenecks.'
        },
        {
          id: '6',
          text: 'Describe how you would design a scalable Node.js API.',
          difficulty: 'hard',
          timeLimit: 120,
          expectedAnswer: 'A scalable Node.js API design includes: 1) Using Express.js or similar framework with proper middleware setup, 2) Implementing layered architecture (controllers, services, data access layers), 3) Database connection pooling and query optimization, 4) Caching with Redis or similar for frequently accessed data, 5) Load balancing across multiple instances, 6) Proper error handling and logging, 7) Input validation and sanitization, 8) Authentication and authorization, 9) Rate limiting and security headers, 10) API documentation with tools like Swagger, 11) Monitoring and health checks, 12) Containerization with Docker for deployment consistency.'
        }
      ];
    }
  } catch (error) {
    console.error('Error generating questions with Hugging Face:', error);
    // Fallback to predefined questions if Hugging Face fails
    return [
      {
        id: '1',
        text: 'What is React and why is it used?',
        difficulty: 'easy',
        timeLimit: 20,
        expectedAnswer: 'React is a JavaScript library for building user interfaces, particularly single-page applications. It allows developers to create reusable UI components and manage application state efficiently. React uses a virtual DOM to optimize rendering performance and provides a declarative approach to building UIs, making code more predictable and easier to debug.'
      },
      {
        id: '2',
        text: 'Explain the concept of state and props in React.',
        difficulty: 'easy',
        timeLimit: 20,
        expectedAnswer: 'Props (short for properties) are read-only inputs passed from parent to child components, enabling data flow down the component tree. State is mutable data managed within a component that can change over time and triggers re-renders when updated. State is initialized in the constructor or using useState hook and updated via setState or set function. While props enable communication between components, state manages data that changes within a component.'
      },
      {
        id: '3',
        text: 'How do you handle forms in React?',
        difficulty: 'medium',
        timeLimit: 60,
        expectedAnswer: 'In React, forms are handled using controlled components where form data is managed by the component\'s state. Each input element has a value prop tied to state and an onChange handler to update state. For complex forms, libraries like Formik or React Hook Form provide validation, error handling, and simplified syntax. Uncontrolled components use refs to access form values directly, but controlled components are preferred for better control and validation.'
      },
      {
        id: '4',
        text: 'Explain the differences between useState and useReducer hooks.',
        difficulty: 'medium',
        timeLimit: 60,
        expectedAnswer: 'useState is simpler and suitable for basic state management with primitive values or simple objects. It returns the current state and a setter function. useReducer is better for complex state logic involving multiple sub-values or when the next state depends on the previous one. It accepts a reducer function and initial state, returning the current state and a dispatch function. useReducer is preferred for state objects with complex update logic and when components need to update state in multiple ways.'
      },
      {
        id: '5',
        text: 'How would you optimize performance in a React application?',
        difficulty: 'hard',
        timeLimit: 120,
        expectedAnswer: 'React performance optimization involves several techniques: 1) Use React.memo to prevent unnecessary re-renders of components, 2) Implement useMemo and useCallback hooks to memoize expensive calculations and functions, 3) Code splitting with React.lazy and Suspense to load components on demand, 4) Virtualize long lists with libraries like react-window, 5) Optimize bundle size by removing unused dependencies, 6) Use production builds, 7) Implement proper key props in lists, 8) Avoid inline object/function creation in render methods, 9) Use React Profiler to identify bottlenecks.'
      },
      {
        id: '6',
        text: 'Describe how you would design a scalable Node.js API.',
        difficulty: 'hard',
        timeLimit: 120,
        expectedAnswer: 'A scalable Node.js API design includes: 1) Using Express.js or similar framework with proper middleware setup, 2) Implementing layered architecture (controllers, services, data access layers), 3) Database connection pooling and query optimization, 4) Caching with Redis or similar for frequently accessed data, 5) Load balancing across multiple instances, 6) Proper error handling and logging, 7) Input validation and sanitization, 8) Authentication and authorization, 9) Rate limiting and security headers, 10) API documentation with tools like Swagger, 11) Monitoring and health checks, 12) Containerization with Docker for deployment consistency.'
      }
    ];
  }
};

export const evaluateAnswer = async (question: string, answer: string, expectedAnswer?: string): Promise<{ score: number; feedback: string }> => {
  try {
    // If answer is empty, give a low score
    if (!answer || answer.trim().length === 0) {
      return {
        score: 0,
        feedback: 'No answer provided. Please provide a more detailed response.'
      };
    }

    // If we have an expected answer, use it for more accurate scoring
    if (expectedAnswer) {
      const prompt = `You are an expert technical interviewer evaluating candidate answers. Compare the candidate's answer with the expected answer and score it on a scale of 0-100 based on accuracy, completeness, and technical depth. Provide detailed feedback explaining the score.

Question: ${question}

Expected Answer: ${expectedAnswer}

Candidate Answer: ${answer}

Return ONLY a JSON object with 'score' (number) and 'feedback' (string) properties. No other text. Example format: {"score":85,"feedback":"Detailed feedback here"}`;

      const response = await hf.textGeneration({
        model: MODEL_NAME,
        inputs: prompt,
        parameters: {
          max_new_tokens: 500,
          temperature: 0.3,
          top_p: 0.9,
          do_sample: true
        }
      });
      
      const responseText = response.generated_text || '';
      
      // Clean the response text to extract JSON
      let cleanResponse = responseText.trim();
      
      // Extract JSON from the response (Mistral often includes explanatory text)
      const jsonStart = cleanResponse.indexOf('{');
      const jsonEnd = cleanResponse.lastIndexOf('}');
      
      if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        cleanResponse = cleanResponse.substring(jsonStart, jsonEnd + 1);
      }
      
      // Try to parse the response as JSON
      try {
        const result = JSON.parse(cleanResponse);
        return {
          score: Math.max(0, Math.min(100, result.score || 50)),
          feedback: result.feedback || 'No feedback provided.'
        };
      } catch (parseError) {
        // If parsing fails, fall back to the original evaluation method
        console.warn('Failed to parse Hugging Face response for detailed evaluation, using original method:', parseError);
      }
    }

    // Original evaluation method (fallback)
    const prompt = `You are an expert technical interviewer evaluating candidate answers. Score the answer on a scale of 0-100 based on accuracy, completeness, and technical depth. Provide detailed feedback explaining the score.

Question: ${question}

Candidate Answer: ${answer}

Return ONLY a JSON object with 'score' (number) and 'feedback' (string) properties. No other text. Example format: {"score":85,"feedback":"Detailed feedback here"}`;

    const response = await hf.textGeneration({
      model: MODEL_NAME,
      inputs: prompt,
      parameters: {
        max_new_tokens: 500,
        temperature: 0.3,
        top_p: 0.9,
        do_sample: true
      }
    });
    
    const responseText = response.generated_text || '';
    
    // Clean the response text to extract JSON
    let cleanResponse = responseText.trim();
    
    // Extract JSON from the response (Mistral often includes explanatory text)
    const jsonStart = cleanResponse.indexOf('{');
    const jsonEnd = cleanResponse.lastIndexOf('}');
    
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      cleanResponse = cleanResponse.substring(jsonStart, jsonEnd + 1);
    }
    
    // Try to parse the response as JSON
    try {
      const result = JSON.parse(cleanResponse);
      return {
        score: Math.max(0, Math.min(100, result.score || 50)),
        feedback: result.feedback || 'No feedback provided.'
      };
    } catch (parseError) {
      // If parsing fails, try a more lenient approach
      console.warn('Failed to parse Hugging Face response, attempting lenient parsing:', parseError);
      
      // Try to extract score and feedback using regex
      const scoreMatch = cleanResponse.match(/"score"\s*:\s*(\d+)/i);
      const feedbackMatch = cleanResponse.match(/"feedback"\s*:\s*"([^"]+)"/i);
      
      if (scoreMatch && feedbackMatch) {
        return {
          score: Math.max(0, Math.min(100, parseInt(scoreMatch[1]) || 50)),
          feedback: feedbackMatch[1] || 'No feedback provided.'
        };
      }
      
      // If that fails, fall back to keyword-based evaluation
      console.warn('Lenient parsing failed, using fallback evaluation');
      
      // Simple keyword-based evaluation for demo purposes
      const questionLower = question.toLowerCase();
      const answerLower = answer.toLowerCase();
      
      let score = 0;
      let feedback = '';
      
      if (questionLower.includes('react')) {
        if (answerLower.includes('component') && answerLower.includes('state') && answerLower.includes('props')) {
          score = Math.floor(Math.random() * 21) + 80; // 80-100
          feedback = 'Excellent understanding of React fundamentals. You clearly explained components, state, and props.';
        } else if (answerLower.includes('library') || answerLower.includes('javascript')) {
          score = Math.floor(Math.random() * 21) + 60; // 60-80
          feedback = 'Good basic understanding of React. Consider elaborating on how components work with state and props.';
        } else {
          score = Math.floor(Math.random() * 21) + 40; // 40-60
          feedback = 'Basic understanding of React but needs improvement. Focus on explaining components and state management.';
        }
      } else if (questionLower.includes('node') || questionLower.includes('api')) {
        if (answerLower.includes('express') && answerLower.includes('server') && answerLower.includes('endpoint')) {
          score = Math.floor(Math.random() * 21) + 80; // 80-100
          feedback = 'Strong Node.js knowledge. You demonstrated understanding of API design and Express framework.';
        } else if (answerLower.includes('server') || answerLower.includes('backend')) {
          score = Math.floor(Math.random() * 21) + 60; // 60-80
          feedback = 'Good understanding of Node.js concepts. Elaborate on specific frameworks and API design patterns.';
        } else {
          score = Math.floor(Math.random() * 21) + 40; // 40-60
          feedback = 'Basic Node.js knowledge. Focus on explaining server-side concepts and API development.';
        }
      } else if (questionLower.includes('performance') || questionLower.includes('optimize')) {
        if (answerLower.includes('memo') && (answerLower.includes('bundle') || answerLower.includes('lazy'))) {
          score = Math.floor(Math.random() * 21) + 80; // 80-100
          feedback = 'Excellent performance optimization knowledge. You mentioned key techniques like memoization and code splitting.';
        } else if (answerLower.includes('cache') || answerLower.includes('debounce')) {
          score = Math.floor(Math.random() * 21) + 60; // 60-80
          feedback = 'Good understanding of performance concepts. Include more specific React optimization techniques.';
        } else {
          score = Math.floor(Math.random() * 21) + 40; // 40-60
          feedback = 'Basic performance knowledge. Focus on React-specific optimization techniques.';
        }
      } else {
        // Generic evaluation based on answer length and content quality
        const wordCount = answer.split(/\s+/).length;
        const sentenceCount = answer.split(/[.!?]+/).length - 1;
        
        if (wordCount > 50 && sentenceCount > 3) {
          score = Math.floor(Math.random() * 21) + 70; // 70-90
          feedback = 'Comprehensive answer with good detail level and structure.';
        } else if (wordCount > 20 && sentenceCount > 1) {
          score = Math.floor(Math.random() * 21) + 50; // 50-70
          feedback = 'Adequate answer but could be more detailed and structured.';
        } else {
          score = Math.floor(Math.random() * 21) + 30; // 30-50
          feedback = 'Brief answer. Try to provide more specific examples and details with better structure.';
        }
      }
      
      return { score, feedback };
    }
  } catch (error) {
    console.error('Error evaluating answer with Hugging Face:', error);
    // Fallback to keyword-based evaluation if Hugging Face fails
    // Better fallback evaluation based on answer content
    if (!answer || answer.trim().length === 0) {
      return {
        score: 0,
        feedback: 'No answer provided. Please provide a more detailed response.'
      };
    }
    
    const wordCount = answer.split(/\s+/).length;
    const sentenceCount = answer.split(/[.!?]+/).length - 1;
    
    let score = 0;
    let feedback = '';
    
    if (wordCount > 50 && sentenceCount > 3) {
      score = Math.floor(Math.random() * 21) + 70; // 70-90
      feedback = 'Comprehensive answer with good detail level and structure (fallback evaluation).';
    } else if (wordCount > 20 && sentenceCount > 1) {
      score = Math.floor(Math.random() * 21) + 50; // 50-70
      feedback = 'Adequate answer but could be more detailed and structured (fallback evaluation).';
    } else {
      score = Math.floor(Math.random() * 21) + 30; // 30-50
      feedback = 'Brief answer. Try to provide more specific examples and details with better structure (fallback evaluation).';
    }
    
    return { score, feedback };
  }
};

export const generateFinalSummary = async (answers: { question: string; answer: string; score: number }[]): Promise<{ score: number; summary: string }> => {
  // If no answers provided, return default values
  if (!answers || answers.length === 0) {
    return { 
      score: 0, 
      summary: 'No answers were provided during the interview.' 
    };
  }

  try {
    // Format the answers for the AI prompt
    const formattedAnswers = answers.map((item, index) => 
      `Question ${index + 1}: ${item.question}\nCandidate Answer: ${item.answer}\nScore: ${item.score}/100`
    ).join('\n\n');
    
    const prompt = `You are an expert HR manager creating interview summaries. Analyze the candidate's answers and create a comprehensive evaluation report. Include overall performance, strengths, areas for improvement, and hiring recommendation.

Please analyze these interview answers and provide a final evaluation:

${formattedAnswers}

Return ONLY a JSON object with 'score' (number, average of individual scores) and 'summary' (string) properties. No other text. Example format: {"score":85,"summary":"Detailed summary here"}`;

    const response = await hf.textGeneration({
      model: MODEL_NAME,
      inputs: prompt,
      parameters: {
        max_new_tokens: 800,
        temperature: 0.3,
        top_p: 0.9,
        do_sample: true
      }
    });
    
    const responseText = response.generated_text || '';
    
    // Clean the response text to extract JSON
    let cleanResponse = responseText.trim();
    
    // Extract JSON from the response (Mistral often includes explanatory text)
    const jsonStart = cleanResponse.indexOf('{');
    const jsonEnd = cleanResponse.lastIndexOf('}');
    
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
      cleanResponse = cleanResponse.substring(jsonStart, jsonEnd + 1);
    }
    
    // Try to parse the response as JSON
    try {
      const result = JSON.parse(cleanResponse);
      // Calculate average score if not provided or invalid
      let averageScore = result.score;
      if (typeof averageScore !== 'number' || averageScore < 0 || averageScore > 100) {
        const totalScore = answers.reduce((sum, item) => sum + item.score, 0);
        averageScore = Math.round(totalScore / answers.length);
      }
      return {
        score: Math.max(0, Math.min(100, averageScore)),
        summary: result.summary || 'No summary provided.'
      };
    } catch (parseError) {
      // If parsing fails, fall back to the original calculation
      console.warn('Failed to parse Hugging Face response, using fallback summary:', parseError);
      const totalScore = answers.reduce((sum, item) => sum + item.score, 0);
      const averageScore = Math.round(totalScore / answers.length);
      
      const strengths = answers.filter(a => a.score > 80).length;
      const weaknesses = answers.filter(a => a.score < 70).length;
      
      const summary = `Overall performance: ${averageScore > 85 ? 'Excellent' : averageScore > 75 ? 'Good' : 'Needs Improvement'}.
      
Strengths:
- ${strengths} strong answers demonstrating expertise
- Good technical communication skills

Areas for improvement:
- ${weaknesses} topics that could use further study
      
Recommendation: ${averageScore > 80 ? 'Strong hire' : averageScore > 70 ? 'Consider for junior position' : 'Not recommended for hire'}`;
      
      return { score: averageScore, summary };
    }
  } catch (error) {
    console.error('Error generating final summary with Hugging Face:', error);
    // Fallback to original calculation if Hugging Face fails
    const totalScore = answers.reduce((sum, item) => sum + item.score, 0);
    const averageScore = Math.round(totalScore / answers.length);
    
    const strengths = answers.filter(a => a.score > 80).length;
    const weaknesses = answers.filter(a => a.score < 70).length;
    
    const summary = `Overall performance: ${averageScore > 85 ? 'Excellent' : averageScore > 75 ? 'Good' : 'Needs Improvement'}.
    
Strengths:
- ${strengths} strong answers demonstrating expertise
- Good technical communication skills

Areas for improvement:
- ${weaknesses} topics that could use further study
    
Recommendation: ${averageScore > 80 ? 'Strong hire' : averageScore > 70 ? 'Consider for junior position' : 'Not recommended for hire'}`;
    
    return { score: averageScore, summary };
  }
};