import express from 'express';
import { syncUser, getMe } from '../controllers/authController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/sync', verifyToken, syncUser);
router.get('/me', verifyToken, getMe);

export default router;
