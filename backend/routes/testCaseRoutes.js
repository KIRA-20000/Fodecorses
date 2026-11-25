import { Router } from 'express';
import {
  listSamples,
  listProblemTestCases,
  addTestCase,
  editTestCase,
  removeTestCase
} from '../controllers/testCaseController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

// Public users can see sample cases only.
router.get('/problem/:problemId/samples', listSamples);

// Only admins can see or manage all test cases.
router.get('/problem/:problemId', authMiddleware, adminMiddleware, listProblemTestCases);
router.post('/problem/:problemId', authMiddleware, adminMiddleware, addTestCase);
router.put('/:id', authMiddleware, adminMiddleware, editTestCase);
router.delete('/:id', authMiddleware, adminMiddleware, removeTestCase);

export default router;
