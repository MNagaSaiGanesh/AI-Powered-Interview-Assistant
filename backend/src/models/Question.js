const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true
  },
  timeLimit: {
    type: Number,
    required: true
  },
  expectedAnswer: {
    type: String
  },
  candidateAnswer: {
    type: String
  },
  aiScore: {
    type: Number
  },
  aiFeedback: {
    type: String
  }
});

module.exports = mongoose.model('Question', questionSchema);