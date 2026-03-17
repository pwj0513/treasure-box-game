import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth.js';
import {
  saveScore,
  getScoresByUserId,
  getTopScores,
  toPublicScore,
} from '../models/GameScore.js';

const router = Router();

// Validation schema for saving scores
const saveScoreSchema = z.object({
  score: z.number().int(),
  boxesOpened: z.number().int().min(1).max(3),
  treasureFound: z.boolean(),
});

// POST /api/scores - Save a game score (auth required)
router.post('/', authMiddleware, (req: Request, res: Response) => {
  try {
    const result = saveScoreSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.flatten().fieldErrors,
      });
      return;
    }

    const { score, boxesOpened, treasureFound } = result.data;
    const userId = req.user!.userId;

    const gameScore = saveScore(userId, score, boxesOpened, treasureFound);

    res.status(201).json({ score: toPublicScore(gameScore) });
  } catch (error) {
    console.error('Save score error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/scores/me - Get current user's scores (auth required)
router.get('/me', authMiddleware, (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const limit = Math.min(parseInt(req.query.limit as string) || 10, 50);

    const scores = getScoresByUserId(userId, limit);

    res.json({ scores: scores.map(toPublicScore) });
  } catch (error) {
    console.error('Get my scores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/scores/top - Get leaderboard (public)
router.get('/top', (_req: Request, res: Response) => {
  try {
    const limit = Math.min(parseInt(_req.query.limit as string) || 10, 50);

    const scores = getTopScores(limit);

    res.json({ scores });
  } catch (error) {
    console.error('Get top scores error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
