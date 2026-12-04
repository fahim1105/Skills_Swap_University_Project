import express from 'express';
import { getChatThreads, getMessages, sendMessage } from '../controllers/messageController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/threads', verifyToken, getChatThreads);
router.get('/:swapRequestId', verifyToken, getMessages);
router.post('/:swapRequestId', verifyToken, sendMessage);

export default router;
