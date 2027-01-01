import { multiplayer } from '../../../platforms/competition/sortie/arena.ts';
import { dogfight } from '../../../games/local/vibeJam-myself-nullrange/assets/scripts/core/duel.ts';
import { dogfight as legacy } from './frozen/nullrange-v1/duel.ts';

export default {
  ...multiplayer(dogfight),
  previous: { ...multiplayer(legacy), version: 'nullrange-dogfight-v1' },
};
