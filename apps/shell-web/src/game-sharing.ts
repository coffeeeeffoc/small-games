const publicParameters: Readonly<Record<string, readonly string[]>> = {
  'carding-car': ['kartChallenge', 'mode', 'theme', 'route', 'vehicle', 'driver', 'seed', 'target'],
  'cops-robbers': ['mode', 'level', 'role', 'first', 'rule'],
  'cops-robbers-realtime': ['mode', 'level', 'role', 'first', 'rule'],
  'letters-words2': ['daily', 'mini', 'v'],
  'vibeJam-myself-history-guess': ['daily', 'route', 'v', 'region', 'timed'],
  'xiangqi-five': ['challenge'],
  'travel-bund': ['route', 'renderDetail'],
  'night-overwatch': ['mission', 'room'],
  'wulong-city': ['challenge'],
};

type ChallengeProtocol = {
  fields: Readonly<Record<string, (value: string) => boolean>>;
  required: readonly string[];
  together?: readonly string[];
};
const oneOf =
  (...values: string[]) =>
  (value: string) =>
    values.includes(value);
const integer =
  (maximum: number, minimum = 0) =>
  (value: string) =>
    /^(0|[1-9]\d*)$/.test(value) &&
    Number.isSafeInteger(Number(value)) &&
    Number(value) >= minimum &&
    Number(value) <= maximum;
const levelId = (value: string) => /^[a-z][a-z0-9-]{0,63}$/.test(value);
const boxFaces = (value: string) => {
  const faces = value.split(',');
  return (
    faces.length === 2 &&
    faces[0] !== faces[1] &&
    faces.every(oneOf('front', 'back', 'top', 'bottom', 'left', 'right'))
  );
};

// Public challenge contracts, kept separate from development/session parameters.
// A malformed or incomplete contract must not turn into a different valid challenge.
const challengeProtocols: Readonly<Record<string, ChallengeProtocol>> = {
  'my-orchard': {
    fields: {
      visit: (value) =>
        /^(?:v1[0-7][0-3][0-3][01][a-z0-9]{24}|v2[A-Za-z0-9_-]{10,248})$/.test(value),
      grove: (value) => /^[A-Za-z0-9_-]{1,236}$/.test(value),
      // Two more cultivar bits per plot, plus the check byte. Every extra row adds four characters.
      cultivars: (value) => /^[A-Za-z0-9_-]{42}(?:[A-Za-z0-9_-]{4}){0,4}$/.test(value),
    },
    required: ['visit'],
  },
  'night-overwatch': {
    fields: {
      mission: (value) =>
        /^(corridor-01|ambush-02|patrol-03|training-60|operation-(00[4-9]|0[1-9]\d|1[01]\d|120))$/.test(
          value,
        ),
      room: (value) => /^[A-F0-9]{12}$/.test(value),
    },
    required: [],
  },
  'porcelain-puzzle': {
    fields: { level: integer(100, 1), room: (value) => /^[A-F0-9]{6}$/.test(value) },
    required: [],
  },
  'chase-thief': {
    fields: {
      chaseChallenge: oneOf('1'),
      level: oneOf('old-town', 'market', 'canal'),
      time: (value) => /^\d{1,2}\.\d$/.test(value) && Number(value) > 0 && Number(value) <= 60,
      mistakes: integer(2),
    },
    required: ['chaseChallenge', 'level', 'time', 'mistakes'],
  },
  'tiny-signals': {
    fields: {
      challenge: oneOf('1'),
      level: oneOf('garden', 'compass', 'bridge', 'wind', 'counterweight', 'echo'),
      targetMoves: integer(100000, 1),
    },
    required: ['challenge', 'level', 'targetMoves'],
  },
  'wulong-city': {
    fields: { challenge: integer(100, 1) },
    required: ['challenge'],
  },
  'surprise-kept': {
    fields: { challenge: (value) => /^birthday-0[1-8]$/.test(value) },
    required: ['challenge'],
  },
  'homebound-station': {
    fields: { station: integer(100, 1) },
    required: ['station'],
  },
  // Slug syntax is public; each Game resolves authored content IDs and validates
  // level-specific goals/face combinations before entering a challenge.
  'waterline-station': {
    fields: { station: levelId, target: integer(99, 1) },
    required: ['station'],
  },
  'rescue-team': {
    fields: { rescueLevel: integer(3, 1) },
    required: ['rescueLevel'],
  },
  'out-of-frame': {
    fields: { challenge: oneOf('frame-v1'), level: levelId, targetMs: integer(3600000) },
    required: ['challenge', 'level'],
  },
  'fold-the-world': {
    fields: { challenge: oneOf('fold-v1'), level: integer(100, 1), targetFolds: integer(1000) },
    required: ['challenge', 'level'],
  },
  'two-sided-box': {
    fields: {
      challenge: oneOf('box-v1'),
      level: levelId,
      faces: boxFaces,
      targetMoves: integer(10000),
    },
    required: ['challenge', 'level', 'faces'],
  },
  'courtyard-chess': {
    fields: { mode: oneOf('tactics'), level: integer(16, 1) },
    required: ['mode', 'level'],
  },
  tetracube: {
    fields: { level: integer(18, 1) },
    required: ['level'],
  },
  'tower-brake': {
    fields: {
      challenge: oneOf('tower-v1'),
      level: oneOf(
        'first-brake',
        'blue-current',
        'left-right',
        'stepping-stones',
        'return-arc',
        'narrow-margins',
        'double-rescue',
        'last-descent',
        ...Array.from({ length: 22 }, (_, i) => 'tower-' + String(i + 9).padStart(2, '0')),
      ),
      targetScore: integer(32500),
    },
    required: ['challenge', 'level'],
  },
  'cage-rescue': {
    fields: {
      challenge: oneOf('rescue-v1'),
      level: (value) => /^rescue-0[1-6]$/.test(value),
      targetRescued: integer(6),
      targetCombo: integer(6),
    },
    required: ['challenge', 'level'],
  },
  'ball-roguelite': {
    fields: {
      challenge: oneOf('orbit-v1', 'orbit-v2', 'orbit-v3', 'orbit-v4'),
      level: oneOf(
        'stardust',
        'prism',
        'flare',
        'frost',
        'void',
        'orbit',
        'lattice',
        'eclipse',
        'endless',
      ),
      seed: integer(0xffffffff, 1),
      targetScore: integer(10000000),
    },
    required: ['challenge', 'level', 'seed'],
  },
  'ember-bounce': {
    fields: {
      emberChallenge: oneOf('2'),
      level: oneOf(
        'first-spark',
        'side-glow',
        'prism-turn',
        'ember-chain',
        'green-comet',
        'crossfire',
        'hot-horizon',
        'last-light',
      ),
      turns: integer(1000, 1),
    },
    required: ['emberChallenge', 'level', 'turns'],
  },
  'place-and-clear': {
    fields: {
      seed: integer(0xffffffff),
      variant: oneOf('classic', 'refill'),
      targetScore: integer(1000000000),
    },
    required: ['seed'],
  },
  'flick-arena': {
    fields: {
      seed: integer(Number.MAX_SAFE_INTEGER),
      layout: oneOf('first-push', 'triangle', 'chain', 'edge', 'cross'),
      targetShots: integer(999, 1),
    },
    required: ['seed', 'layout'],
  },
  'moss-garden': {
    fields: {
      level: (value) => /^moss-(0[1-9]|[1-9]\d{1,2}|1000)$/.test(value),
      targetHints: integer(10000),
      targetMistakes: integer(10000),
      targetTime: integer(604800000),
    },
    required: ['level'],
    together: ['targetHints', 'targetMistakes', 'targetTime'],
  },
};

/** Public mode parameters shared by catalog entries and same-game sharing. */
export function publicGameQuery(gameId: string, search: string): string {
  if (search.length > 2048) return '';
  const incoming = new URLSearchParams(search);
  const parameters = new URLSearchParams();
  if (gameId === 'skybound-odyssey') {
    if (
      incoming.getAll('game').length !== 1 ||
      incoming.get('game') !== gameId ||
      incoming.getAll('room').length + incoming.getAll('route').length !== 1
    )
      return '';
    const room = incoming.get('room'),
      route = incoming.get('route');
    if (room && /^[A-F0-9]{12}$/.test(room)) return 'game=' + gameId + '&room=' + room;
    if (route && oneOf('dream', 'snowline', 'cloudpass', 'wavecrest', 'endless')(route))
      return 'game=' + gameId + '&route=' + route;
    return '';
  }
  const dualEntry = gameId === 'tetracube' || gameId === 'courtyard-chess';
  if (gameId === 'courtyard-chess' && incoming.has('room') && incoming.has('mode')) return '';
  if (
    dualEntry &&
    ((incoming.has('room') && incoming.has('level')) ||
      (incoming.has('game') &&
        (incoming.getAll('game').length !== 1 || incoming.get('game') !== gameId)))
  )
    return '';
  const towerInvite = gameId === 'tower-brake' && incoming.has('towerRoom');
  if (towerInvite && ['challenge', 'level', 'targetScore', 'room'].some((key) => incoming.has(key)))
    return '';
  const roomsEnabled =
    dualEntry || ['cops-robbers', 'cops-robbers-realtime', 'xiangqi-five'].includes(gameId);
  if (towerInvite || (roomsEnabled && incoming.has('room'))) {
    const roomKey = towerInvite ? 'towerRoom' : 'room';
    const rooms = incoming.getAll(roomKey),
      games = incoming.getAll('game');
    if (
      rooms.length !== 1 ||
      !/^[A-F0-9]{12}$/.test(rooms[0]) ||
      games.length > 1 ||
      (games.length === 1 && games[0] !== gameId)
    )
      return '';
    return new URLSearchParams({ [roomKey]: rooms[0] }).toString();
  }
  const protocol = challengeProtocols[gameId];
  if (protocol) {
    if (protocol.required.some((key) => !incoming.has(key))) return '';
    if (
      gameId === 'my-orchard' &&
      incoming.has('cultivars') &&
      !incoming.get('visit')?.startsWith('v2')
    )
      return '';
    // Only the full first chunk of a v2 orchard can have a continuation.
    if (gameId === 'my-orchard' && incoming.has('grove') && incoming.get('visit')?.length !== 250)
      return '';
    if (
      protocol.together?.some((key) => incoming.has(key)) &&
      protocol.together.some((key) => !incoming.has(key))
    )
      return '';
    for (const [key, validate] of Object.entries(protocol.fields)) {
      const values = incoming.getAll(key);
      if (values.length > 1 || (values.length === 1 && !validate(values[0]))) return '';
      if (values.length === 1) parameters.set(key, values[0]);
    }
    return parameters.toString();
  }
  for (const key of publicParameters[gameId] ?? []) {
    const values = incoming.getAll(key);
    if (values.length > 1 || (values[0] && !/^[A-Za-z0-9_-]{1,64}$/.test(values[0]))) return '';
    if (values[0]) parameters.set(key, values[0]);
  }
  return parameters.toString();
}

/** Share the published Game entry and its public challenge, never Shell credentials. */
export function gameShareUrl(gameId: string, entryUrl: string, currentUrl?: string): string {
  const entry = new URL(entryUrl);
  entry.search = publicGameQuery(gameId, entry.search);
  entry.hash = '';
  entry.username = '';
  entry.password = '';
  if (!currentUrl) return entry.href;
  try {
    const current = new URL(currentUrl);
    if (current.origin !== entry.origin || current.pathname !== entry.pathname) return entry.href;
    // Each Game independently validates the selected mode and its rules.
    entry.search = publicGameQuery(gameId, current.search);
  } catch {
    // A navigated or inaccessible frame still has a usable public entry.
  }
  return entry.href;
}
