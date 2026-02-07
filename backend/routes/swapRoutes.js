const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const swapController = require('../controllers/swapController');

router.post('/', authMiddleware, swapController.createSwap);

router.get('/', authMiddleware, swapController.listUserSwaps);

router.get('/:id', authMiddleware, swapController.getSwap);

router.post('/:id/message', authMiddleware, swapController.addMessage);

router.put('/:id/respond', authMiddleware, swapController.respondToSwap);

router.delete('/:id', authMiddleware, swapController.deleteSwap);


module.exports = router;