import { Router } from 'express';
import { getUserProfile, getMySubmissionHistory } from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/me/submissions', authMiddleware, getMySubmissionHistory);
router.get('/:id', getUserProfile);

export default router;
