import type { VocabularyEntry } from '../game/types';

export const foodVocabulary: VocabularyEntry[] = [
  { conceptId: 'food.apple', zh: '苹果', en: 'apple', category: 'food', level: 1, icon: 'apple' },
  { conceptId: 'food.bread', zh: '面包', en: 'bread', category: 'food', level: 1, icon: 'bread' },
  { conceptId: 'food.milk', zh: '牛奶', en: 'milk', category: 'food', level: 1, icon: 'milk' },
  { conceptId: 'food.banana', zh: '香蕉', en: 'banana', category: 'food', level: 1, icon: 'banana' },
  { conceptId: 'food.rice', zh: '米饭', en: 'rice', category: 'food', level: 1, icon: 'rice' },
  { conceptId: 'food.water', zh: '水', en: 'water', category: 'food', level: 1, icon: 'water' },
];

export function validateVocabulary(entries: VocabularyEntry[]): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const entry of entries) {
    if (!entry.conceptId.trim()) errors.push('conceptId must not be empty');
    if (ids.has(entry.conceptId)) errors.push(`duplicate conceptId: ${entry.conceptId}`);
    ids.add(entry.conceptId);
    if (!entry.zh.trim()) errors.push(`missing zh for ${entry.conceptId}`);
    if (!entry.en.trim()) errors.push(`missing en for ${entry.conceptId}`);
    if (!entry.category.trim()) errors.push(`missing category for ${entry.conceptId}`);
    if (!Number.isInteger(entry.level) || entry.level < 1) errors.push(`invalid level for ${entry.conceptId}`);
  }
  return errors;
}
