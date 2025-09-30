import React, { useState, useEffect, useRef } from 'react';
import { Button, Upload, message, Form, Input, Modal, Progress, Card, Typography, Space, Spin, Descriptions } from 'antd';
import { UploadOutlined, FilePdfOutlined, FileWordOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { v4 as uuidv4 } from 'uuid';
import { 
  setCurrentCandidate, 
  addCandidate, 
  updateCandidate, 
  setQuestions, 
  updateQuestion, 
  setCurrentQuestionIndex, 
  setTimeRemaining, 
  setIsPaused 
} from '../store/interviewSlice';
import type { RootState, Candidate } from '../types';
import { parseResume } from '../utils/resumeParser';
import type { ParsedResumeData } from '../utils/resumeParser';
import { generateQuestions, evaluateAnswer, generateFinalSummary } from '../utils/aiService';
import type { UploadProps } from 'antd/es/upload/interface';

const { Text } = Typography;

const IntervieweeView: React.FC = () => {
  const dispatch = useDispatch();
  const {
    currentCandidateId,
    candidates,
    questions,
    currentQuestionIndex,
    timeRemaining,
    isPaused
  } = useSelector((state: RootState) => state.interview);

  const [form] = Form.useForm();
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [parsedResumeData, setParsedResumeData] = useState<ParsedResumeData | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isCollectingInfo, setIsCollectingInfo] = useState(false);
  const [isInterviewStarted, setIsInterviewStarted] = useState(false);
  const [isAnswerSubmitted, setIsAnswerSubmitted] = useState(false);
  const [answer, setAnswer] = useState('');
  const [showWelcomeBack, setShowWelcomeBack] = useState(false);
  const [welcomeBackHandled, setWelcomeBackHandled] = useState(false);
  const [infoSaved, setInfoSaved] = useState(false);
  const [isNewSession, setIsNewSession] = useState(false); // Track if this is a new session, default to false
  // Local timer state for smooth UI updates
  const [localTimeRemaining, setLocalTimeRemaining] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isNewInterviewRef = useRef(false); // Use ref instead of state to track new interview
  const candidateQuestions = currentCandidateId ? questions[currentCandidateId] || [] : [];
  const currentQuestion = candidateQuestions[currentQuestionIndex];

  // Check for unfinished sessions on component mount
  useEffect(() => {
    // Only show "Welcome Back" if:
    // 1. We have a candidate
    // 2. The interview is in progress
    // 3. We haven't already handled the welcome back
    // 4. The candidate actually has questions (indicating a real in-progress interview)
    // 5. This is not a new session (to prevent showing welcome back for new interviews)
    if (currentCandidateId && candidates[currentCandidateId] && !welcomeBackHandled && !isNewSession) {
      const candidate = candidates[currentCandidateId];
      // Show "Welcome Back" if the interview was in progress and not completed
      if (candidate.status === 'in-progress') {
        // Additional check: only show welcome back if there are actually questions
        // This prevents showing welcome back for a newly created candidate
        const candidateQuestions = questions[currentCandidateId] || [];
        if (candidateQuestions.length > 0) {
          setShowWelcomeBack(true);
          // If the interview was already started, we need to resume the timer
          if (isInterviewStarted && candidateQuestions.length > 0 && currentQuestionIndex < candidateQuestions.length) {
            if (timeRemaining > 0 && !isPaused) {
              // Timer will automatically start via useEffect
            }
          }
        }
      }
    }
  }, [currentCandidateId, candidates, isInterviewStarted, questions, currentQuestionIndex, timeRemaining, isPaused, welcomeBackHandled, isNewSession]);

  // Effect to sync local time with Redux time
  useEffect(() => {
    setLocalTimeRemaining(timeRemaining);
  }, [timeRemaining]);

  // Effect to start/stop timer based on pause state
  useEffect(() => {
    // Only start timer if we have an in-progress interview
    const currentCandidate = currentCandidateId ? candidates[currentCandidateId] : null;
    const hasInProgressInterview = currentCandidate && currentCandidate.status === 'in-progress';
    
    // Start timer if we have an in-progress interview, current question, not paused, and time remaining
    if (hasInProgressInterview && currentQuestion && !isPaused && localTimeRemaining > 0) {
      startLocalTimer();
    } else {
      stopLocalTimer();
    }

    // Cleanup on unmount
    return () => {
      stopLocalTimer();
    };
  }, [isInterviewStarted, currentQuestion, isPaused, localTimeRemaining, currentCandidateId, candidates]);

  const startLocalTimer = () => {
    stopLocalTimer(); // Clear any existing timer
    
    timerRef.current = setInterval(() => {
      setLocalTimeRemaining(prev => {
        const newTime = prev - 1;
        
        // Update Redux store
        dispatch(setTimeRemaining(newTime));
        
        // Handle time expiration
        if (newTime <= 0) {
          stopLocalTimer();
          handleAutoSubmit();
        }
        
        return newTime;
      });
    }, 1000);
  };

  const stopLocalTimer = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const handleUpload: UploadProps['beforeUpload'] = (file) => {
    const isPdf = file.type === 'application/pdf';
    const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    
    if (!isPdf && !isDocx) {
      message.error('You can only upload PDF or DOCX files!');
      return false;
    }
    
    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error('File must be smaller than 10MB!');
      return false;
    }
    
    setResumeFile(file);
    setParsedResumeData(null); // Reset parsed data when new file is selected
    return false;
  };

  const handleResumeUpload = async () => {
    if (!resumeFile) {
      message.error('Please select a resume file!');
      return;
    }

    setIsUploading(true);
    
    try {
      // Parse resume to extract candidate info
      const parsedData = await parseResume(resumeFile);
      setParsedResumeData(parsedData); // Store parsed data to display
      
      // Create new candidate
      const candidateId = uuidv4();
      const newCandidate: Candidate = {
        id: candidateId,
        name: parsedData.name || '',
        email: parsedData.email || '',
        phone: parsedData.phone || '',
        status: 'pending',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      dispatch(addCandidate(newCandidate));
      dispatch(setCurrentCandidate(candidateId));
      
      // Set flag to indicate this is a new interview
      isNewInterviewRef.current = true;
      setIsNewSession(true); // Mark this as a new session
      
      // Always show the information collection form to allow user verification/editing
      setIsCollectingInfo(true);
      // Use setTimeout to ensure the form is rendered before setting values
      setTimeout(() => {
        form.setFieldsValue({
          name: parsedData.name || '',
          email: parsedData.email || '',
          phone: parsedData.phone || ''
        });
      }, 0);
    } catch (error) {
      message.error('Failed to parse resume. Please try again.');
      console.error('Resume parsing error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleInfoSubmit = async (values: { name: string; email: string; phone: string }) => {
    if (!currentCandidateId) return;
    
    // Update candidate with provided information
    dispatch(updateCandidate({
      id: currentCandidateId,
      updates: {
        name: values.name,
        email: values.email,
        phone: values.phone
      }
    }));
    
    // Show confirmation and allow user to start interview manually
    message.success('Information saved successfully. Click "Start Interview" to begin.');
    setIsCollectingInfo(false);
    setInfoSaved(true); // Show the start interview button
  };

  const startInterview = async (candidateId: string) => {
    try {
      // Set flag to indicate this is a new interview start
      isNewInterviewRef.current = true;
      setIsNewSession(true); // Mark this as a new session
      
      // Show loading message while generating questions
      message.loading('Preparing your interview questions...', 0);
      
      // Generate questions
      const generatedQuestions = await generateQuestions();
      message.destroy(); // Remove loading message
      
      // Set timer for first question BEFORE marking candidate as in-progress
      const firstQuestion = generatedQuestions[0];
      dispatch(setTimeRemaining(firstQuestion.timeLimit));
      setLocalTimeRemaining(firstQuestion.timeLimit); // Sync local state
      
      dispatch(setQuestions({ candidateId, questions: generatedQuestions }));
      
      // Mark candidate as in-progress
      dispatch(updateCandidate({
        id: candidateId,
        updates: { status: 'in-progress' }
      }));
      
      // Start interview
      dispatch(setCurrentQuestionIndex(0));
      setIsInterviewStarted(true);
    } catch (error) {
      message.destroy(); // Remove loading message
      message.error('Failed to start interview. Please try again.');
      console.error('Interview start error:', error);
    }
  };

  const handleAutoSubmit = () => {
    // Auto-submit with empty answer if no answer provided
    handleSubmitAnswer(answer || '', true); // Pass true to indicate auto-submit
  };

  const handleSubmitAnswer = async (answerText: string, isAutoSubmit = false) => {
    if (!currentCandidateId || !currentQuestion) return;
    
    stopLocalTimer(); // Stop timer when submitting
    
    setIsAnswerSubmitted(true);
    
    try {
      // Show loading message while evaluating
      message.loading('Evaluating your answer...', 0);
      
      // Evaluate answer with AI, using expected answer for more accurate scoring
      const evaluation = await evaluateAnswer(currentQuestion.text, answerText, currentQuestion.expectedAnswer);
      message.destroy(); // Remove loading message
      
      // Update question with answer and evaluation
      dispatch(updateQuestion({
        candidateId: currentCandidateId,
        questionIndex: currentQuestionIndex,
        updates: {
          candidateAnswer: answerText,
          aiScore: evaluation.score,
          aiFeedback: evaluation.feedback
        }
      }));
      
      // Move to next question or finish interview
      if (currentQuestionIndex < candidateQuestions.length - 1) {
        if (isAutoSubmit) {
          // If auto-submit (timer ran out), move immediately to next question
          moveToNextQuestion();
        } else {
          // If manual submit, show evaluation for 3 seconds before moving
          setTimeout(() => {
            moveToNextQuestion();
          }, 3000);
        }
      } else {
        // Last question, finish interview
        finishInterview();
      }
    } catch (error) {
      message.destroy(); // Remove loading message
      message.error('Failed to evaluate answer. Please try again.');
      console.error('Answer evaluation error:', error);
      setIsAnswerSubmitted(false);
    }
  };

  const moveToNextQuestion = () => {
    if (!currentCandidateId) return;
    
    const nextIndex = currentQuestionIndex + 1;
    const nextQuestion = candidateQuestions[nextIndex];
    
    // Set timer for next question BEFORE updating the question index
    dispatch(setTimeRemaining(nextQuestion.timeLimit));
    setLocalTimeRemaining(nextQuestion.timeLimit); // Sync local state
    
    dispatch(setCurrentQuestionIndex(nextIndex));
    setAnswer('');
    setIsAnswerSubmitted(false);
    
    // Timer will automatically start via useEffect
  };

  const finishInterview = async () => {
    stopLocalTimer(); // Stop timer when finishing
    
    // Show loading message while processing
    message.loading('Processing your interview results...', 0);
    
    try {
      // Calculate final score and summary
      if (currentCandidateId) {
        const candidateQuestions = questions[currentCandidateId] || [];
        const answeredQuestions = candidateQuestions.filter(q => q.candidateAnswer && q.aiScore !== undefined);
        
        if (answeredQuestions.length > 0) {
          // Generate final summary
          const answersForSummary = answeredQuestions.map(q => ({
            question: q.text,
            answer: q.candidateAnswer || '',
            score: q.aiScore || 0
          }));
          
          const summaryResult = await generateFinalSummary(answersForSummary);
          
          // Update candidate with final score and summary
          dispatch(updateCandidate({
            id: currentCandidateId,
            updates: {
              score: summaryResult.score,
              summary: summaryResult.summary,
              status: 'completed',
              updatedAt: new Date()
            }
          }));
          
          message.destroy(); // Remove loading message
          message.success('Interview completed! Thank you for participating.');
        } else {
          // No questions answered, still mark as completed
          dispatch(updateCandidate({
            id: currentCandidateId,
            updates: {
              status: 'completed',
              updatedAt: new Date()
            }
          }));
          message.destroy(); // Remove loading message
          message.success('Interview completed! Thank you for participating.');
        }
      }
    } catch (error) {
      console.error('Failed to finish interview:', error);
      message.destroy(); // Remove loading message
      message.error('There was an issue completing your interview. Please try again.');
      
      // Still mark as completed even if there's an error
      if (currentCandidateId) {
        dispatch(updateCandidate({
          id: currentCandidateId,
          updates: {
            status: 'completed',
            updatedAt: new Date()
          }
        }));
      }
    }
  };

  const handlePause = () => {
    stopLocalTimer();
    dispatch(setIsPaused(true));
  };

  const handleResume = () => {
    dispatch(setIsPaused(false));
    // Timer will automatically start via useEffect
  };

  const handleWelcomeBackContinue = async () => {
    setShowWelcomeBack(false);
    setWelcomeBackHandled(true);
    setIsInterviewStarted(true);
    
    // Timer will automatically start via useEffect if needed
  };

  const handleWelcomeBackRestart = async () => {
    setShowWelcomeBack(false);
    setWelcomeBackHandled(true);
    if (currentCandidateId) {
      stopLocalTimer(); // Stop any existing timer
      // Reset interview state
      dispatch(setCurrentQuestionIndex(0));
      setIsInterviewStarted(false);
      
      // Set flag to indicate this is a new interview start
      isNewInterviewRef.current = true;
      setIsNewSession(true); // Mark this as a new session
      
      // Generate new questions
      const generatedQuestions = await generateQuestions();
      dispatch(setQuestions({ candidateId: currentCandidateId, questions: generatedQuestions }));
      
      // Set timer for first question BEFORE setting interview as started
      const firstQuestion = generatedQuestions[0];
      dispatch(setTimeRemaining(firstQuestion.timeLimit));
      setLocalTimeRemaining(firstQuestion.timeLimit); // Sync local state
      
      setIsInterviewStarted(true);
    }
  };

  // Render upload form
  // Show upload form only if there's no current candidate or the candidate is pending
  const currentCandidate = currentCandidateId ? candidates[currentCandidateId] : null;
  const hasInProgressInterview = currentCandidate && currentCandidate.status === 'in-progress';
  
  if (!hasInProgressInterview && !isCollectingInfo && !infoSaved) {
    return (
      <div className="interviewee-view">
        <Card title="Upload Resume" style={{ maxWidth: 500, margin: '2rem auto' }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Text>Please upload your resume to begin the interview process.</Text>
            
            <Upload 
              beforeUpload={handleUpload}
              maxCount={1}
              showUploadList={false}
            >
              <Button icon={<UploadOutlined />}>Select Resume</Button>
            </Upload>
            
            {resumeFile && (
              <div>
                <Text strong>Selected file: </Text>
                <Text>
                  {resumeFile.name} 
                  {resumeFile.type === 'application/pdf' && <FilePdfOutlined style={{ color: '#ff4d4f', marginLeft: 8 }} />}
                  {resumeFile.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' && <FileWordOutlined style={{ color: '#1890ff', marginLeft: 8 }} />}
                </Text>
              </div>
            )}
            
            {/* Display parsed resume data */}
            {parsedResumeData && (
              <Card title="Extracted Information" size="small" style={{ marginTop: 16 }}>
                <Descriptions column={1} size="small" bordered>
                  <Descriptions.Item label="Name">{parsedResumeData.name || 'Not found'}</Descriptions.Item>
                  <Descriptions.Item label="Email">{parsedResumeData.email || 'Not found'}</Descriptions.Item>
                  <Descriptions.Item label="Phone">{parsedResumeData.phone || 'Not found'}</Descriptions.Item>
                </Descriptions>
              </Card>
            )}
            
            <Button 
              type="primary" 
              onClick={handleResumeUpload} 
              disabled={!resumeFile}
              loading={isUploading}
            >
              Upload and Start Interview
            </Button>
          </Space>
        </Card>
      </div>
    );
  }

  // Render information collection form
  if (isCollectingInfo) {
    return (
      <div className="interviewee-view">
        <Card title="Complete Your Information" style={{ maxWidth: 500, margin: '2rem auto' }}>
          <Text>Please verify and update your information before starting the interview.</Text>
          
          <Form
            form={form}
            layout="vertical"
            onFinish={handleInfoSubmit}
            style={{ marginTop: '1rem' }}
          >
            <Form.Item
              name="name"
              label="Full Name"
              rules={[{ required: true, message: 'Please enter your full name' }]}
            >
              <Input placeholder="Enter your full name" />
            </Form.Item>
            
            <Form.Item
              name="email"
              label="Email Address"
              rules={[
                { required: true, message: 'Please enter your email' },
                { type: 'email', message: 'Please enter a valid email' }
              ]}
            >
              <Input placeholder="Enter your email address" />
            </Form.Item>
            
            <Form.Item
              name="phone"
              label="Phone Number"
              rules={[{ required: true, message: 'Please enter your phone number' }]}
            >
              <Input placeholder="Enter your phone number" />
            </Form.Item>
            
            <Form.Item>
              <Button type="primary" htmlType="submit">
                Save Information
              </Button>
            </Form.Item>
          </Form>
        </Card>
      </div>
    );
  }

  // Render start interview button after information is saved
  // Show this only if there's a candidate but no in-progress interview
  if (infoSaved && !hasInProgressInterview) {
    return (
      <div className="interviewee-view">
        <Card title="Ready to Start Interview" style={{ maxWidth: 500, margin: '2rem auto' }}>
          <Text>Your information has been saved. Click the button below to start your interview.</Text>
          <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
            <Button type="primary" onClick={() => startInterview(currentCandidateId!)}>
              Start Interview
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  // Render interview view
  return (
    <div className="interviewee-view">
      {showWelcomeBack && (
        <Modal
          title="Welcome Back!"
          visible={showWelcomeBack}
          onCancel={() => setShowWelcomeBack(false)}
          footer={null}
        >
          <Text>It looks like you have an unfinished interview. Would you like to continue where you left off or restart?</Text>
          <div className="btn-group" style={{ marginTop: '1.5rem' }}>
            <Button type="primary" onClick={handleWelcomeBackContinue}>
              Continue
            </Button>
            <Button onClick={handleWelcomeBackRestart}>
              Restart
            </Button>
          </div>
        </Modal>
      )}
      
      {/* Check if interview is completed - show simple thank you message */}
      {currentCandidateId && candidates[currentCandidateId] && candidates[currentCandidateId].status === 'completed' && (
        <Card title="Interview Completed">
          <div style={{ textAlign: 'center', padding: '2rem' }}>
            <Text strong>Thank you for completing the interview!</Text>
            <div style={{ marginTop: '2rem' }}>
              <Button type="primary" onClick={() => {
                // Reset the interview state to go back to resume upload
                dispatch(setCurrentCandidate(null));
                // Reset other relevant state variables
                setIsInterviewStarted(false);
                setInfoSaved(false);
                setWelcomeBackHandled(false);
                setShowWelcomeBack(false);
                // Also reset the form
                form.resetFields();
                // Clear resume file
                setResumeFile(null);
                setParsedResumeData(null);
                // Clear questions
                setAnswer('');
                setIsAnswerSubmitted(false);
              }}>
                Back to Resume Upload
              </Button>
            </div>
          </div>
        </Card>
      )}
      
      {/* Show interview questions if not completed and there's an in-progress interview */}
      {hasInProgressInterview && currentQuestion && currentCandidateId && candidates[currentCandidateId]?.status !== 'completed' && (
        <Card title={`Question ${currentQuestionIndex + 1} of ${candidateQuestions.length}`}>
          <div style={{ marginBottom: '1rem' }}>
            <Text strong>Difficulty: </Text>
            <Text>{currentQuestion.difficulty.charAt(0).toUpperCase() + currentQuestion.difficulty.slice(1)}</Text>
          </div>
          
          <div style={{ marginBottom: '1rem' }}>
            <Text>{currentQuestion.text}</Text>
          </div>
          
          <div style={{ marginBottom: '1rem' }}>
            <Progress 
              percent={Math.round(((currentQuestion.timeLimit - localTimeRemaining) / currentQuestion.timeLimit) * 100)} 
              status={localTimeRemaining < 10 ? "exception" : "normal"}
            />
            <Text>Time remaining: {localTimeRemaining} seconds</Text>
          </div>
          
          {!isAnswerSubmitted ? (
            <div>
              <textarea
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
                style={{ width: '100%', minHeight: 120, marginBottom: '1rem' }}
                disabled={isPaused}
              />
              
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  {isPaused ? (
                    <Button type="primary" onClick={handleResume}>
                      Resume
                    </Button>
                  ) : (
                    <Button onClick={handlePause}>
                      Pause
                    </Button>
                  )}
                </div>
                
                <Button 
                  type="primary" 
                  onClick={() => handleSubmitAnswer(answer)}
                  disabled={!answer.trim()}
                >
                  Submit Answer
                </Button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '2rem' }}>
              <Spin tip="Evaluating your answer..." />
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

export default IntervieweeView;