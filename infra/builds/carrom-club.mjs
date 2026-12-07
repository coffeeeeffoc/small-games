// Compatibility entry point for the single-game commands and existing channel environments.
import { carromBuild } from '../../game-build.local.mjs';

const game = 'carrom-club';
export default {
  ...carromBuild,
  backend: process.env.CARROM_API_URL ? [true] : carromBuild.backend,
  targets: carromBuild.targets.map((target) => ({
    ...target,
    ...(target.adUnits?.[game] ? { ads: [true] } : {}),
  })),
};
