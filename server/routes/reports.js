import express from 'express';
import { createReport, getReports, actionReport } from '../controllers/reportController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.post('/', verifyToken, createReport);
router.get('/', verifyToken, requireAdmin, getReports);
router.put('/:id/action', verifyToken, requireAdmin, actionReport);

export default router;
