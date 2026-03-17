import { db } from '../config/database.js';

export interface GameScore {
  id: number;
  user_id: number;
  score: number;
  boxes_opened: number;
  treasure_found: boolean;
  played_at: string;
}

export interface GameScorePublic {
  id: number;
  score: number;
  boxesOpened: number;
  treasureFound: boolean;
  playedAt: string;
}

export interface LeaderboardEntry {
  username: string;
  score: number;
  playedAt: string;
}

export function saveScore(
  userId: number,
  score: number,
  boxesOpened: number,
  treasureFound: boolean
): GameScore {
  const stmt = db.prepare(`
    INSERT INTO game_scores (user_id, score, boxes_opened, treasure_found)
    VALUES (?, ?, ?, ?)
  `);
  const result = stmt.run(userId, score, boxesOpened, treasureFound ? 1 : 0);
  return findById(result.lastInsertRowid as number)!;
}

export function findById(id: number): GameScore | undefined {
  const stmt = db.prepare('SELECT * FROM game_scores WHERE id = ?');
  return stmt.get(id) as GameScore | undefined;
}

export function getScoresByUserId(userId: number, limit: number = 10): GameScore[] {
  const stmt = db.prepare(`
    SELECT * FROM game_scores
    WHERE user_id = ?
    ORDER BY played_at DESC
    LIMIT ?
  `);
  return stmt.all(userId, limit) as GameScore[];
}

export function getTopScores(limit: number = 10): LeaderboardEntry[] {
  const stmt = db.prepare(`
    SELECT u.username, gs.score, gs.played_at
    FROM game_scores gs
    JOIN users u ON gs.user_id = u.id
    ORDER BY gs.score DESC, gs.played_at ASC
    LIMIT ?
  `);
  return (stmt.all(limit) as { username: string; score: number; played_at: string }[]).map(
    (row) => ({
      username: row.username,
      score: row.score,
      playedAt: row.played_at,
    })
  );
}

export function toPublicScore(score: GameScore): GameScorePublic {
  return {
    id: score.id,
    score: score.score,
    boxesOpened: score.boxes_opened,
    treasureFound: Boolean(score.treasure_found),
    playedAt: score.played_at,
  };
}
