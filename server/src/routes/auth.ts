import { Router, Request, Response } from 'express';
import { z } from 'zod';
import {
  hashPassword,
  verifyPassword,
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  verifyRefreshToken,
  getRefreshTokenExpiry,
} from '../services/authService.js';
import {
  createUser,
  findByEmail,
  findByUsername,
  findById,
  toPublicUser,
  saveRefreshToken,
  findRefreshToken,
  revokeRefreshToken,
} from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// Validation schemas
const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be at most 20 characters')
    .regex(/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
});

const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

// Helper to set refresh token cookie
function setRefreshTokenCookie(res: Response, token: string): void {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/api/auth',
  });
}

// POST /api/auth/signup
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const result = signUpSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.flatten().fieldErrors,
      });
      return;
    }

    const { email, username, password } = result.data;

    // Check if email already exists
    if (findByEmail(email)) {
      res.status(400).json({ error: 'Email already registered' });
      return;
    }

    // Check if username already exists
    if (findByUsername(username)) {
      res.status(400).json({ error: 'Username already taken' });
      return;
    }

    // Create user
    const passwordHash = await hashPassword(password);
    const user = createUser(email, username, passwordHash);

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      username: user.username,
    });
    const { token: refreshToken } = generateRefreshToken(user.id);

    // Save refresh token hash
    const tokenHash = hashRefreshToken(refreshToken);
    saveRefreshToken(user.id, tokenHash, getRefreshTokenExpiry());

    // Set cookie and respond
    setRefreshTokenCookie(res, refreshToken);
    res.status(201).json({
      user: toPublicUser(user),
      accessToken,
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/signin
router.post('/signin', async (req: Request, res: Response) => {
  try {
    const result = signInSchema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        error: 'Validation failed',
        details: result.error.flatten().fieldErrors,
      });
      return;
    }

    const { email, password } = result.data;

    // Find user
    const user = findByEmail(email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Verify password
    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      username: user.username,
    });
    const { token: refreshToken } = generateRefreshToken(user.id);

    // Save refresh token hash
    const tokenHash = hashRefreshToken(refreshToken);
    saveRefreshToken(user.id, tokenHash, getRefreshTokenExpiry());

    // Set cookie and respond
    setRefreshTokenCookie(res, refreshToken);
    res.json({
      user: toPublicUser(user),
      accessToken,
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/logout
router.post('/logout', authMiddleware, (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (refreshToken) {
      const tokenHash = hashRefreshToken(refreshToken);
      revokeRefreshToken(tokenHash);
    }

    res.clearCookie('refreshToken', { path: '/api/auth' });
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/auth/me
router.get('/me', authMiddleware, (req: Request, res: Response) => {
  try {
    const user = findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ user: toPublicUser(user) });
  } catch (error) {
    console.error('Me error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/auth/refresh
router.post('/refresh', (req: Request, res: Response) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      res.status(401).json({ error: 'No refresh token' });
      return;
    }

    // Verify JWT
    const payload = verifyRefreshToken(refreshToken);
    if (!payload) {
      res.status(401).json({ error: 'Invalid refresh token' });
      return;
    }

    // Check token in database
    const tokenHash = hashRefreshToken(refreshToken);
    const storedToken = findRefreshToken(tokenHash);
    if (!storedToken || storedToken.revoked_at) {
      res.status(401).json({ error: 'Refresh token revoked' });
      return;
    }

    // Check expiry
    if (new Date(storedToken.expires_at) < new Date()) {
      res.status(401).json({ error: 'Refresh token expired' });
      return;
    }

    // Revoke old token (rotation)
    revokeRefreshToken(tokenHash);

    // Get user
    const user = findById(payload.userId);
    if (!user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    // Generate new tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      username: user.username,
    });
    const { token: newRefreshToken } = generateRefreshToken(user.id);

    // Save new refresh token
    const newTokenHash = hashRefreshToken(newRefreshToken);
    saveRefreshToken(user.id, newTokenHash, getRefreshTokenExpiry());

    // Set cookie and respond
    setRefreshTokenCookie(res, newRefreshToken);
    res.json({ accessToken });
  } catch (error) {
    console.error('Refresh error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
