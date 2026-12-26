import type { ResolutionResult } from './types';

export type SessionPhase = 'playing' | 'paused' | 'won' | 'lost';

export interface SessionConfig {
  moveLimit: number;
  goalTarget: number;
}

export interface GameSession {
  phase: SessionPhase;
  movesLeft: number;
  score: number;
  goalProgress: number;
  goalTarget: number;
  swapsMade: number;
  cascadeDepth: number;
}

export function createSession(config: SessionConfig): GameSession {
  if (!Number.isInteger(config.moveLimit) || config.moveLimit < 1) throw new Error('moveLimit must be a positive integer');
  if (!Number.isInteger(config.goalTarget) || config.goalTarget < 1) throw new Error('goalTarget must be a positive integer');
  return {
    phase: 'playing',
    movesLeft: config.moveLimit,
    score: 0,
    goalProgress: 0,
    goalTarget: config.goalTarget,
    swapsMade: 0,
    cascadeDepth: 0,
  };
}

export function commitResolution(session: GameSession, result: ResolutionResult): GameSession {
  if (session.phase !== 'playing' || result.cleared.length === 0) return session;
  const clearedCount = result.cleared.length;
  const nextMoves = Math.max(0, session.movesLeft - 1);
  const nextProgress = session.goalProgress + clearedCount;
  const cascadeMultiplier = 1 + Math.min(3, Math.max(0, result.cascades - 1)) * 0.25;
  const nextScore = session.score + Math.round(clearedCount * 10 * cascadeMultiplier);
  return {
    ...session,
    phase: nextProgress >= session.goalTarget ? 'won' : nextMoves === 0 ? 'lost' : 'playing',
    movesLeft: nextMoves,
    score: nextScore,
    goalProgress: nextProgress,
    swapsMade: session.swapsMade + 1,
    cascadeDepth: Math.max(session.cascadeDepth, result.cascades),
  };
}

export function pauseSession(session: GameSession): GameSession {
  return session.phase === 'playing' ? { ...session, phase: 'paused' } : session;
}

export function resumeSession(session: GameSession): GameSession {
  return session.phase === 'paused' ? { ...session, phase: 'playing' } : session;
}

export function restartSession(config: SessionConfig): GameSession {
  return createSession(config);
}
