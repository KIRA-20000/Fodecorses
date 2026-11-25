import { Router } from 'express';
import { listTags, addTag, editTag, removeTag } from '../controllers/tagController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';

const router = Router();

router.get('/', listTags);
router.post('/', authMiddleware, adminMiddleware, addTag);
router.put('/:id', authMiddleware, adminMiddleware, editTag);
router.delete('/:id', authMiddleware, adminMiddleware, removeTag);

export default router;
