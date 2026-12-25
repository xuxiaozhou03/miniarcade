export interface LevelConfig {
  id: string;
  version: number;
  width: number;
  height: number;
  targetScore: number;
  tiles: string[];
}

export function validateLevelConfig(value: unknown): { valid: boolean; errors: string[]; level?: LevelConfig } {
  const errors: string[] = [];
  if (!value || typeof value !== 'object') return { valid: false, errors: ['Level config must be an object'] };
  const raw = value as Record<string, unknown>;
  if (typeof raw.id !== 'string' || raw.id.trim().length === 0) errors.push('id must be a non-empty string');
  if (!Number.isInteger(raw.version) || Number(raw.version) < 1) errors.push('version must be a positive integer');
  if (!Number.isInteger(raw.width) || Number(raw.width) < 3 || Number(raw.width) > 12) errors.push('width must be an integer from 3 to 12');
  if (!Number.isInteger(raw.height) || Number(raw.height) < 3 || Number(raw.height) > 12) errors.push('height must be an integer from 3 to 12');
  if (!Number.isInteger(raw.targetScore) || Number(raw.targetScore) < 1) errors.push('targetScore must be a positive integer');
  if (!Array.isArray(raw.tiles) || raw.tiles.length !== Number(raw.width) * Number(raw.height)) {
    errors.push('tiles length must equal width × height');
  } else if (raw.tiles.some(tile => typeof tile !== 'string' || tile.length === 0)) {
    errors.push('every tile must be a non-empty string');
  }
  if (errors.length > 0) return { valid: false, errors };
  return {
    valid: true,
    errors,
    level: raw as unknown as LevelConfig,
  };
}
