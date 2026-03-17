# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Interactive treasure box game built with React 18, TypeScript, and Vite. Players click treasure boxes to find the hidden treasure while avoiding skeletons. Finding treasure earns +$100, opening a skeleton box costs -$50. Supports user authentication with JWT tokens and SQLite storage.

## Commands

```bash
npm install     # Install dependencies (both frontend and server)
npm run dev     # Start both frontend (localhost:3000) and backend (localhost:3001) concurrently
npm run build   # Production build for frontend (/build) and server (/server/dist)
```

**Server-only commands (from /server directory):**
```bash
npm run dev     # Start backend server with hot reload (tsx watch)
npm run build   # Compile TypeScript to /dist
```

## Architecture

**Frontend (React + Vite):**
- React 18.3.1 with TypeScript
- Vite 6.3.5 (SWC compiler)
- Tailwind CSS with oklch design tokens
- Framer Motion for animations
- Radix UI + shadcn-style components

**Backend (Express + SQLite):**
- Express.js REST API on port 3001
- SQLite (better-sqlite3) for persistent storage
- JWT authentication with access/refresh token pattern
- bcrypt for password hashing
- Zod for request validation

**Key Files:**
- `src/App.tsx` - Main game component with game logic and auth UI
- `src/features/auth/` - Authentication feature (context, forms, modal)
- `src/components/ui/` - Reusable shadcn UI components
- `server/src/index.ts` - Express server entry point
- `server/src/routes/auth.ts` - Auth API endpoints (/api/auth/*)
- `server/src/config/database.ts` - SQLite database initialization
- `server/database/` - SQLite database file storage

**API Endpoints:**
- `POST /api/auth/signup` - Create new user
- `POST /api/auth/signin` - Login, returns JWT tokens
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - Clear refresh token
- `GET /api/auth/me` - Get current user (requires Bearer token)

**Game State (in App.tsx):**
- `boxes` - Array of 3 boxes with hasTreasure and isOpened states
- `score` - Current player score
- `gameEnded` - Game end state
- Random treasure placement on mount/reset

**Path Alias:**
- `@` → `./src` (configured in vite.config.ts)

## Styling Conventions

- Use Tailwind utility classes
- Design tokens use oklch color system with CSS variables
- Dark mode supported via CSS variables
- Grid layout: `grid-cols-1 md:grid-cols-3` for responsive boxes

## Animation Patterns

- Framer Motion for 3D flip animations (rotateY 180°)
- Scale transitions on hover/click states
- Use existing animation patterns in App.tsx as reference
