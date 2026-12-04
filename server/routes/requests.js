import express from 'express';
import {
  createSwapRequest,
  getMyRequests,
  updateRequestStatus,
} from '../controllers/requestController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.post('/', verifyToken, createSwapRequest);
router.get('/', verifyToken, getMyRequests);
router.put('/:id/status', verifyToken, updateRequestStatus);

export default router;
