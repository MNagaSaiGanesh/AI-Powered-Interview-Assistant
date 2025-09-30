const Candidate = require('../models/Candidate');
const Interview = require('../models/Interview');
const Question = require('../models/Question');

// Get interview by candidate ID
exports.getInterviewByCandidateId = async (req, res) => {
  try {
    const interview = await Interview.findOne({ candidateId: req.params.candidateId })
      .populate('questions');
    
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }
    
    res.json(interview);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create or update interview questions
exports.setQuestions = async (req, res) => {
  try {
    const { candidateId, questions } = req.body;
    
    // Find or create interview
    let interview = await Interview.findOne({ candidateId });
    if (!interview) {
      interview = new Interview({ candidateId, questions: [] });
    }
    
    // Clear existing questions
    await Question.deleteMany({ _id: { $in: interview.questions } });
    
    // Create new questions
    const questionDocs = await Question.insertMany(questions);
    const questionIds = questionDocs.map(q => q._id);
    
    // Update interview with new questions
    interview.questions = questionIds;
    interview.currentQuestionIndex = 0;
    const savedInterview = await interview.save();
    
    // Populate questions for response
    await savedInterview.populate('questions');
    
    res.json(savedInterview);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update question
exports.updateQuestion = async (req, res) => {
  try {
    const { candidateId, questionIndex, updates } = req.body;
    
    const interview = await Interview.findOne({ candidateId });
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }
    
    if (questionIndex >= interview.questions.length) {
      return res.status(400).json({ message: 'Invalid question index' });
    }
    
    // Get the question ID
    const questionId = interview.questions[questionIndex];
    
    // Update the question
    const updatedQuestion = await Question.findByIdAndUpdate(
      questionId,
      updates,
      { new: true }
    );
    
    res.json(updatedQuestion);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Update interview state
exports.updateInterviewState = async (req, res) => {
  try {
    const { candidateId, updates } = req.body;
    
    const interview = await Interview.findOneAndUpdate(
      { candidateId },
      updates,
      { new: true }
    ).populate('questions');
    
    if (!interview) {
      return res.status(404).json({ message: 'Interview not found' });
    }
    
    res.json(interview);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};