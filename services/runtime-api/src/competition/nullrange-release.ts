import { z } from 'zod';

export const nullrangeGame = 'vibeJam-myself-nullrange';
const versions = z.enum(['nullrange-dogfight-v1', 'nullrange-dogfight-v2']);

/** Unversioned requests come from the original flight client, including cached H5 sessions. */
export function flightVersion(game: string, header: unknown) {
  if (game !== nullrangeGame) return undefined;
  return header === undefined ? 'nullrange-dogfight-v1' : versions.parse(header);
}
