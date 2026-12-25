export interface ProgressV2 {
  version: 2;
  levelId: string;
  bestScore: number;
  unlockedLevels: string[];
}

const STORAGE_KEY = 'miniarcade.progress';

export type ProgressResult =
  | { status: 'loaded'; progress: ProgressV2; migrated: boolean }
  | { status: 'empty' }
  | { status: 'corrupted'; error: string }
  | { status: 'unavailable'; error: string };

export function saveProgress(progress: ProgressV2, storage: Storage = localStorage): 'saved' | 'unavailable' {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return 'saved';
  } catch {
    return 'unavailable';
  }
}

export function loadProgress(storage: Storage = localStorage): ProgressResult {
  let raw: string | null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return { status: 'unavailable', error: 'Storage is unavailable' };
  }
  if (raw === null) return { status: 'empty' };
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (parsed.version === 1) {
      if (typeof parsed.levelId !== 'string' || !Number.isFinite(parsed.bestScore)) {
        return { status: 'corrupted', error: 'Invalid v1 progress fields' };
      }
      const progress: ProgressV2 = {
        version: 2,
        levelId: parsed.levelId,
        bestScore: Number(parsed.bestScore),
        unlockedLevels: [parsed.levelId],
      };
      try {
        storage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch {
        return { status: 'unavailable', error: 'Storage is unavailable during migration' };
      }
      return { status: 'loaded', progress, migrated: true };
    }
    if (
      parsed.version !== 2 ||
      typeof parsed.levelId !== 'string' ||
      !Number.isFinite(parsed.bestScore) ||
      !Array.isArray(parsed.unlockedLevels) ||
      parsed.unlockedLevels.some(level => typeof level !== 'string')
    ) {
      return { status: 'corrupted', error: 'Progress data does not match schema v2' };
    }
    return {
      status: 'loaded',
      progress: {
        version: 2,
        levelId: parsed.levelId,
        bestScore: Number(parsed.bestScore),
        unlockedLevels: parsed.unlockedLevels as string[],
      },
      migrated: false,
    };
  } catch {
    return { status: 'corrupted', error: 'Progress JSON is invalid' };
  }
}

export function clearProgress(storage: Storage = localStorage): boolean {
  try {
    storage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
