export type DisplayLanguage = 'zh' | 'en';

export interface VocabularyEntry {
  conceptId: string;
  zh: string;
  en: string;
  category: string;
  level: number;
  icon?: string;
  pronunciation?: string;
}

export interface Tile {
  tileId: string;
  conceptId: string;
  displayLanguage: DisplayLanguage;
}

export type Board = Array<Tile | null>;

export interface MatchGroup {
  conceptId: string;
  indices: number[];
  orientation: 'horizontal' | 'vertical';
}

export interface ResolutionResult {
  board: Board;
  cleared: Tile[];
  cascades: number;
}
