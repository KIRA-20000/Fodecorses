import { Router } from 'express';
import { getStandings } from '../controllers/standingsController.js';

const router = Router();

// Public global leaderboard.
router.get('/', getStandings);

export default router;
