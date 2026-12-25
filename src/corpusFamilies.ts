/**
 * Corpus families: a named collection of saved corpora (the periods of a corpus, groups to compare,
 * any corpora picked on the map). A family holds the ids of its members, not copies of them; a
 * member removed from My corpora simply drops out of the family.
 */

export const FAMILY_PREFIX = 'family:';
const FAMILIES_KEY = 'neo-dhlab-corpus-families';

export interface CorpusFamily {
  id: string;
  label: string;
  /** Saved corpus ids (or preset ids), in the family's own order. */
  members: string[];
  /** How the family was made: by a peptide, by gathering corpora on the map, or by splitting an uploaded table on a column. */
  op?: 'period' | 'press' | 'picked' | 'upload';
  /** The corpus a peptide split into this family. */
  parent?: string;
  /** Whether the parts stand on the map; else the family is one card. */
  expanded?: boolean;
  createdAt: string;
}

export function loadFamilies(): CorpusFamily[] {
  try {
    const v = JSON.parse(localStorage.getItem(FAMILIES_KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveFamilies(families: CorpusFamily[]) {
  try {
    localStorage.setItem(FAMILIES_KEY, JSON.stringify(families));
  } catch {
    // not remembered
  }
}

export function newFamilyId(): string {
  return `${FAMILY_PREFIX}${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
