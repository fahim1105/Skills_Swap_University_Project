import express from 'express';
import { getUserProfile, updateProfile } from '../controllers/userController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/:id', getUserProfile);
router.put('/profile', verifyToken, updateProfile);

export default router;
