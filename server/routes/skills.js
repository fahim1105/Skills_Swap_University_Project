import express from 'express';
import {
  getSkills,
  getSkillById,
  getMySkills,
  getSuggestedMatches,
  createSkill,
  updateSkill,
  deleteSkill,
} from '../controllers/skillController.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getSkills);
router.get('/my', verifyToken, getMySkills);
router.get('/suggested', verifyToken, getSuggestedMatches);
router.get('/:id', getSkillById);
router.post('/', verifyToken, createSkill);
router.put('/:id', verifyToken, updateSkill);
router.delete('/:id', verifyToken, deleteSkill);

export default router;
