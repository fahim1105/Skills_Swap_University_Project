import express from 'express';
import {
  getAdminStats,
  getAdminUsers,
  toggleBanUser,
  deleteUser,
  getAdminSkills,
  toggleRemoveSkill,
} from '../controllers/adminController.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireAdmin);

router.get('/stats', getAdminStats);
router.get('/users', getAdminUsers);
router.put('/users/:id/ban', toggleBanUser);
router.delete('/users/:id', deleteUser);
router.get('/skills', getAdminSkills);
router.put('/skills/:id/toggle-remove', toggleRemoveSkill);

export default router;
