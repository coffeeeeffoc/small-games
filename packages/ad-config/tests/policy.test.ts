import { describe, expect, it, vi } from 'vitest';

import { evaluateAdOffer, resolveAdPolicy } from '@coffeeeeffoc/ad-config';

describe('ad policy', () => {
  it('validates every layer when a mini-game host returns a non-callable Function', async () => {
    // Exercise a fresh schema before another call can cache a generated parser.
    vi.resetModules();
    const { evaluateAdOffer: offer } = await import('@coffeeeeffoc/ad-config');
    const stub = new Proxy(globalThis.Function, { construct: () => ({}) });
    vi.stubGlobal('Function', stub);
    try {
      expect(offer({}, 'chase-thief:protection', [], 100).allowed).toBe(true);
      expect(offer({ platform: { enabled: false } }, 'reward', [], 100).reason).toBe('disabled');
      expect(() => offer({ game: { cooldownMs: -1 } }, 'reward', [], 100)).toThrow(/cooldownMs/);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('applies platform, Shell, Game, and Reward Opportunity precedence', () => {
    expect(
      resolveAdPolicy(
        {
          platform: { enabled: false },
          shell: { cooldownMs: 200 },
          game: { cooldownMs: 100, maxPerSession: 3 },
          opportunities: { revive: { enabled: true, cooldownMs: 10, maxPerSession: 9 } },
        },
        'revive',
      ),
    ).toEqual({ enabled: false, cooldownMs: 200, maxPerSession: 3 });
  });

  it('evaluates disabled, session cap, cooldown, and allowed decisions purely', () => {
    expect(evaluateAdOffer({ platform: { enabled: false } }, 'reward', [], 100).reason).toBe(
      'disabled',
    );
    expect(evaluateAdOffer({ platform: { maxPerSession: 1 } }, 'reward', [10], 100).reason).toBe(
      'frequency-cap',
    );
    expect(evaluateAdOffer({ platform: { cooldownMs: 100 } }, 'reward', [50], 100).reason).toBe(
      'cooldown',
    );
    expect(evaluateAdOffer({}, 'reward', [], 100).allowed).toBe(true);
  });
});
