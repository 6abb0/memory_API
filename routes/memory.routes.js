const express = require('express');
const router = express.Router();

const { getMemories, searchMemories, createMemory, updateMemory,deleteMemory, getMemoryById, getContext } = require('../controllers/memory.controller');

//ROUTES

router.get('/', getMemories);
router.get('/search', searchMemories);
router.get('/:id', getMemoryById);
router.post('/', createMemory);
router.put('/:id', updateMemory);
router.delete('/:id', deleteMemory);
router.post('/context', getContext);


module.exports = router;