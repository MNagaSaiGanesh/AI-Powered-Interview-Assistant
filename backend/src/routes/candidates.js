const express = require('express');
const router = express.Router();
const candidatesController = require('../controllers/candidatesController');

// GET /api/candidates
router.get('/', candidatesController.getCandidates);

// GET /api/candidates/:id
router.get('/:id', candidatesController.getCandidateById);

// POST /api/candidates
router.post('/', candidatesController.createCandidate);

// PUT /api/candidates/:id
router.put('/:id', candidatesController.updateCandidate);

// DELETE /api/candidates/:id
router.delete('/:id', candidatesController.deleteCandidate);

module.exports = router;