import { Router } from 'express';
import {
  listProblems,
  getProblem,
  addProblem,
  editProblem,
  removeProblem
} from '../controllers/problemController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.get('/', listProblems);
router.get('/:id', getProblem);
router.post('/', authMiddleware, adminMiddleware, addProblem);
router.put('/:id', authMiddleware, adminMiddleware, editProblem);
router.delete('/:id', authMiddleware, adminMiddleware, removeProblem);

export default router;
