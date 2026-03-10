const express = require('express');
const router  = express.Router();
const { getBorrows, borrowBook, returnBook, getStats } = require('../controllers/borrowController');

// NOTE: /stats and /return/:id must come before /:id to avoid param conflicts
router.get('/stats',       getStats);
router.get('/',            getBorrows);
router.post('/',           borrowBook);
router.put('/return/:id',  returnBook);

module.exports = router;
