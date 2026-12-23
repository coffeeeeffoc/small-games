import { HostError, type GameDefinition, type GameManifest } from '@coffeeeeffoc/game-contract';
import type { DynamicContentEnvelope } from '@coffeeeeffoc/content-schema';
import type { CanvasGameTarget } from '@coffeeeeffoc/canvas-game-adapter';
import manifest from './manifest.json';
import { LEVELS } from './content.ts';
import { validateLevel } from './rules.ts';
import { createMossGame } from './controller.ts';

export const mossGardenManifest = manifest as GameManifest;
export const defaultMossGardenEnvelope: DynamicContentEnvelope = {
  gameId: 'moss-garden',
  schemaVersion: 1,
  revision: 2,
  payload: { levels: LEVELS },
};

export function validateMossContent(input: DynamicContentEnvelope) {
  if (
    input.gameId !== 'moss-garden' ||
    input.schemaVersion !== 1 ||
    !Number.isInteger(input.revision)
  )
    throw new HostError({
      code: 'CONTENT_INCOMPATIBLE',
      message: 'Unsupported garden content version',
    });
  const payload = input.payload as { levels?: unknown } | null;
  if (!payload || !Array.isArray(payload.levels) || payload.levels.length !== LEVELS.length)
    throw new HostError({
      code: 'CONTENT_INCOMPATIBLE',
      message: 'Garden level catalog is incomplete',
    });
  payload.levels.forEach((level, index) => {
    validateLevel(level);
    // Version 1 saves use the reviewed static catalog; a changed catalog needs a revision migration.
    if (JSON.stringify(level) !== JSON.stringify(LEVELS[index]))
      throw new HostError({
        code: 'CONTENT_INCOMPATIBLE',
        message: 'Unreviewed garden level revision',
      });
  });
}

export const mossGardenCanvasDefinition: GameDefinition<CanvasGameTarget> = {
  manifest: mossGardenManifest,
  async mount(target, host) {
    if (host.session.gameId !== 'moss-garden')
      throw new HostError({ code: 'INVALID_INPUT', message: 'Garden session identity mismatch' });
    const content = await host.content.load();
    validateMossContent(content);
    const advertising =
      (content.payload as { advertisingConfigured?: boolean }).advertisingConfigured === true;
    const sounds = new Map<string, ReturnType<NonNullable<CanvasGameTarget['createSound']>>>();
    if (target.createSound)
      for (const [kind, clip] of [
        ['place', 'pop'],
        ['mark', 'pencil'],
        ['win', 'stars'],
        ['music', 'meadow'],
      ]) {
        try {
          sounds.set(
            kind,
            target.createSound(`moon/${clip}.mp3`, {
              volume: kind === 'music' ? 0.38 : 0.7,
              loop: kind === 'music',
            }),
          );
        } catch {
          /* Optional media. */
        }
      }
    let playing = false;
    const game = await createMossGame(
      {
        ...target,
        native: true,
        canReward: () => advertising && host.session.adAuthority !== 'none',
        onMusic(enabled) {
          if (playing === enabled) return;
          playing = enabled;
          const track = sounds.get('music');
          if (enabled) track?.play();
          else track?.stop();
        },
        feedback(kind, enabled) {
          if (enabled) sounds.get(kind)?.play();
        },
      },
      host,
    );
    return {
      pause() {
        game.pause();
        sounds.forEach((s) => s.stop());
        playing = false;
      },
      resume: () => game.resume(),
      async dispose() {
        await game.dispose();
        sounds.forEach((sound) => sound.dispose());
      },
    };
  },
};
