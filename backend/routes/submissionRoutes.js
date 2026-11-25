import { Router } from 'express';
import { submitCode, getSubmissionDetails } from '../controllers/submissionController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/', authMiddleware, submitCode);
router.get('/:id', authMiddleware, getSubmissionDetails);

export default router;
