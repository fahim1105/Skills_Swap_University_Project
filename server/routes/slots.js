import express from 'express';
import { getMySlots, createSlot, deleteSlot } from '../controllers/slotController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/my', verifyToken, getMySlots);
router.post('/', verifyToken, createSlot);
router.delete('/:id', verifyToken, deleteSlot);

export default router;
