import { z } from 'zod';

export const courtyardGame = 'courtyard-chess';
const versions = z.enum(['courtyard-v1', 'courtyard-v2']);

// The first H5 release sends no build header. Never put it in a revised room.
export function courtyardVersion(game: string, header: unknown) {
  if (game !== courtyardGame) return undefined;
  return header === undefined ? 'courtyard-v1' : versions.parse(header);
}

export function courtyardPuzzle(version: string) {
  return version === 'courtyard-v2' ? 'yard-puzzles-v2' : 'yard-puzzles-v1';
}
