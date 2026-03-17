import { db } from '../config/database.js';

export interface User {
  id: number;
  email: string;
  username: string;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

export interface UserPublic {
  id: number;
  email: string;
  username: string;
  createdAt: string;
}

export function createUser(email: string, username: string, passwordHash: string): User {
  const stmt = db.prepare(`
    INSERT INTO users (email, username, password_hash)
    VALUES (?, ?, ?)
  `);
  const result = stmt.run(email, username, passwordHash);
  return findById(result.lastInsertRowid as number)!;
}

export function findByEmail(email: string): User | undefined {
  const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
  return stmt.get(email) as User | undefined;
}

export function findByUsername(username: string): User | undefined {
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  return stmt.get(username) as User | undefined;
}

export function findById(id: number): User | undefined {
  const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
  return stmt.get(id) as User | undefined;
}

export function toPublicUser(user: User): UserPublic {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    createdAt: user.created_at,
  };
}

// Refresh token operations
export function saveRefreshToken(userId: number, tokenHash: string, expiresAt: Date): void {
  const stmt = db.prepare(`
    INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
    VALUES (?, ?, ?)
  `);
  stmt.run(userId, tokenHash, expiresAt.toISOString());
}

export function findRefreshToken(tokenHash: string): { user_id: number; expires_at: string; revoked_at: string | null } | undefined {
  const stmt = db.prepare(`
    SELECT user_id, expires_at, revoked_at
    FROM refresh_tokens
    WHERE token_hash = ?
  `);
  return stmt.get(tokenHash) as { user_id: number; expires_at: string; revoked_at: string | null } | undefined;
}

export function revokeRefreshToken(tokenHash: string): void {
  const stmt = db.prepare(`
    UPDATE refresh_tokens
    SET revoked_at = CURRENT_TIMESTAMP
    WHERE token_hash = ?
  `);
  stmt.run(tokenHash);
}

export function revokeAllUserTokens(userId: number): void {
  const stmt = db.prepare(`
    UPDATE refresh_tokens
    SET revoked_at = CURRENT_TIMESTAMP
    WHERE user_id = ? AND revoked_at IS NULL
  `);
  stmt.run(userId);
}
