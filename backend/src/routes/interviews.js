const express = require('express');
const router = express.Router();
const interviewsController = require('../controllers/interviewsController');

// GET /api/interviews/:candidateId
router.get('/:candidateId', interviewsController.getInterviewByCandidateId);

// POST /api/interviews/questions
router.post('/questions', interviewsController.setQuestions);

// PUT /api/interviews/question
router.put('/question', interviewsController.updateQuestion);

// PUT /api/interviews/state
router.put('/state', interviewsController.updateInterviewState);

module.exports = router;