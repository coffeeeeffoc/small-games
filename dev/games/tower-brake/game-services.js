import './client.js';
// Game-scoped services reuse the existing competition identity, without renewing a run's owner.
const nativeNames = { wechat: 'wx', bilibili: 'bl', douyin: 'tt', kuaishou: 'ks', taptap: 'tap' };
const failure = (code, message = '排行榜暂不可用，本地挑战仍可继续。') =>
  Object.assign(new Error(message), { code });
const updateRequired = (code) =>
  [
    'RULE_VERSION_CHANGED',
    'RULE_NEW_GAMES_DISABLED',
    'RULE_VERSION_RETIRED',
    'BUILD_DISABLED',
    'BUILD_REMOVED',
    'BACKEND_VERSION_DISABLED',
    'NIGHT_RELEASE_UNAVAILABLE',
  ].includes(code);

export function createGameServices({
  gameId,
  ruleVersion,
  multiplayerVersion = ruleVersion,
  storage: suppliedStorage,
  onRequest,
  sessionOwner,
}) {
  if (!/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/.test(gameId)) throw failure('INVALID_GAME');
  const config = { ...globalThis.__COMPETITION_CONFIG__, game: gameId };
  if (globalThis.__COMPETITION_CONFIG__?.game && globalThis.__COMPETITION_CONFIG__.game !== gameId)
    throw failure('IDENTITY_SCOPE_MISMATCH');
  const sdk = globalThis[nativeNames[config.platform]];
  const base = (config.apiUrl || '/api/competition/v1').replace(/\/$/, '');
  const path = '/games/' + encodeURIComponent(gameId);
  const owners = new Map(),
    roomOwners = new Map(),
    roomLeases = new Map(),
    connectionEpochs = new Map();
  let matchOwner;
  let storage = suppliedStorage;
  if (!storage && gameId === 'night-overwatch' && !Object.hasOwn(nativeNames, config.platform)) {
    storage = globalThis.__nightStorage;
    if (!storage) throw failure('STORAGE_UNAVAILABLE', 'Night storage is not initialized');
  }
  if (!storage) {
    try {
      storage = sdk || globalThis.localStorage;
    } catch {
      /* Existing non-Night/native memory-only identity behavior. */
    }
  }
  const auth = globalThis.__createCompetitionIdentity({
    config,
    sdk,
    storage,
    request: transport,
  });
  async function transport(url, body, owner) {
    const headers = { 'content-type': 'application/json' };
    if (gameId === 'night-overwatch' && config.release?.buildId) {
      if (
        typeof config.release.buildId !== 'string' ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(config.release.buildId)
      )
        throw failure('INVALID_BUILD');
      headers['X-Game-Build'] = config.release.buildId;
    }
    // The original TapTap build has no build header and keeps the v1 simulation.
    if (gameId === 'vibeJam-myself-nullrange' && ruleVersion === 'nullrange-dogfight-v2')
      headers['X-Game-Build'] = ruleVersion;
    if (owner?.token) headers.authorization = 'Bearer ' + owner.token;
    let response;
    try {
      if (sdk) {
        const result = await new Promise((resolve, reject) =>
          sdk.request({
            url: base + url,
            method: body === undefined ? 'GET' : 'POST',
            header: headers,
            data: body,
            timeout: 8000,
            success: resolve,
            fail: reject,
          }),
        );
        response = { status: result.statusCode, data: result.data };
      } else {
        const result = await fetch(base + url, {
          method: body === undefined ? 'GET' : 'POST',
          headers,
          ...(body === undefined ? {} : { body: JSON.stringify(body) }),
          credentials: 'omit',
          redirect: 'error',
          signal: AbortSignal.timeout(8000),
        });
        response = { status: result.status, data: await result.json() };
      }
    } catch {
      throw failure('SERVICE_UNAVAILABLE');
    }
    if (response.status < 200 || response.status >= 300)
      throw failure(response.data?.error || 'SERVICE_UNAVAILABLE');
    return response.data;
  }
  async function request(url, body, credential) {
    credential ||= await auth.current();
    const expected = sessionOwner?.();
    if (expected && credential.playerId !== expected) throw failure('IDENTITY_CHANGED');
    if (storage?.refresh) await storage.refresh();
    auth.assertCurrent(credential);
    const data = await transport(url, body, credential).catch((error) => {
      auth.invalidate(credential, error);
      notifyRequest(
        url,
        body === undefined ? 'GET' : 'POST',
        credential.playerId,
        error.code || 'SERVICE_UNAVAILABLE',
      );
      throw error;
    });
    if (storage?.refresh) await storage.refresh();
    auth.assertCurrent(credential);
    notifyRequest(url, body === undefined ? 'GET' : 'POST', credential.playerId);
    return data;
  }
  function notifyRequest(url, method, playerId, error) {
    if (gameId !== 'night-overwatch' || url === path || !onRequest) return;
    try {
      onRequest({ path: url, method, playerId, ...(error ? { error } : {}) });
    } catch {
      /* Presentation observers must not alter request outcomes. */
    }
  }
  async function owner(id) {
    const value = owners.get(id);
    if (!value) throw failure('SESSION_EXPIRED');
    return auth.forOwner(value);
  }
  function rememberRoom(code, credential) {
    if (!code) return;
    roomOwners.set(code, { ...credential });
    while (roomOwners.size > 8) roomOwners.delete(roomOwners.keys().next().value);
  }
  async function roomRequest(code, operation, body) {
    const leaseId = roomLeases.get(code);
    const epoch = (connectionEpochs.get(code) || 0) + (operation === 'connect' ? 1 : 0);
    if (operation === 'connect') connectionEpochs.set(code, epoch);
    if (body !== undefined && leaseId && !['connect', 'spectate'].includes(operation))
      body = { ...body, leaseId };
    const suffix = operation
      ? '/' + operation
      : leaseId
        ? '?leaseId=' + encodeURIComponent(leaseId)
        : '';
    const credential = roomOwners.has(code)
      ? await auth.forOwner(roomOwners.get(code))
      : await auth.current();
    const data = await request(
      `${path}/rooms/${encodeURIComponent(code)}${suffix}`,
      body,
      credential,
    );
    if (data.leaseId && (connectionEpochs.get(code) || 0) === epoch)
      roomLeases.set(code, data.leaseId);
    if (operation === 'leave') {
      roomOwners.delete(code);
      matchOwner = undefined;
    } else rememberRoom(code, credential);
    if (operation === 'rematch') rememberRoom(data.rematch, credential);
    return data;
  }
  async function openRoom(operation, body) {
    const previous = body.switchFrom?.code;
    const credential =
      previous && roomOwners.has(previous)
        ? await auth.forOwner(roomOwners.get(previous))
        : operation === '/join' && roomOwners.has(body.code)
          ? await auth.forOwner(roomOwners.get(body.code))
          : await auth.current();
    const room = await request(path + '/rooms' + operation, body, credential);
    if (previous) {
      roomOwners.delete(previous);
      roomLeases.delete(previous);
      matchOwner = undefined;
    }
    rememberRoom(room.code, credential);
    if (room.leaseId) roomLeases.set(room.code, room.leaseId);
    return room;
  }
  async function adjustDevelopmentAssets(command, expectedPlayerId) {
    const credential = await auth.current();
    if (expectedPlayerId && credential.playerId !== expectedPlayerId)
      throw failure('IDENTITY_CHANGED');
    const result = await request(path + '/development/assets', command, credential);
    if (
      (await auth.current()).playerId !== credential.playerId ||
      result.playerId !== credential.playerId
    )
      throw failure('IDENTITY_CHANGED');
    return result;
  }
  async function nightChatRequest(suffix, body, expectedPlayerId) {
    if (gameId !== 'night-overwatch') throw failure('GAME_UNAVAILABLE');
    const credential = await auth.current();
    if (expectedPlayerId && credential.playerId !== expectedPlayerId)
      throw failure('IDENTITY_CHANGED');
    const result = await request(path + '/chat' + suffix, body, credential);
    if ((await auth.current()).playerId !== credential.playerId) throw failure('IDENTITY_CHANGED');
    return result;
  }
  return {
    config,
    ruleVersion,
    authority: auth.authority,
    legacyGuestAuthority: auth.legacyGuestAuthority,
    savedOwner() {
      const saved = auth.saved();
      return saved ? { playerId: saved.playerId || saved.userId } : null;
    },
    session: () => auth.current(),
    logout() {
      owners.clear();
      roomOwners.clear();
      roomLeases.clear();
      connectionEpochs.clear();
      matchOwner = undefined;
      return auth.logout();
    },
    metadata: () => request(path),
    adjustDevelopmentAssets,
    profile: (patch) => request('/me', patch),
    async updateProfile(patch) {
      const credential = await auth.current();
      const profile = await request('/me', patch, credential);
      await auth.acceptProfile(profile, credential);
      return profile;
    },
    // Keep club requests under the current game's scope and the original wallet owner.
    async club(operation, input, expectedPlayerId) {
      if (
        !['lobby', 'friends', 'messages', 'presence', 'wallet', 'rankings', 'emotes'].includes(
          operation,
        )
      )
        throw failure('INVALID_OPERATION');
      const credential = await auth.current();
      if (!expectedPlayerId || credential.playerId !== expectedPlayerId)
        throw failure('IDENTITY_CHANGED');
      let suffix = operation === 'lobby' ? '' : '/' + operation;
      if (operation === 'rankings') {
        suffix +=
          '?' +
          Object.entries(input)
            .map(([k, v]) => encodeURIComponent(k) + '=' + encodeURIComponent(String(v)))
            .join('&');
        input = undefined;
      }
      if (operation === 'emotes') {
        if (!/^[A-F0-9]{12}$/.test(input?.code)) throw failure('INVALID_ROOM');
        suffix = '/rooms/' + input.code + '/emotes';
        input = input.message;
      }
      return request(path + '/club' + suffix, input, credential);
    },
    listRooms: () => request(path + '/rooms'),
    history: ({ cursor } = {}) =>
      request(path + '/history' + (cursor ? '?cursor=' + encodeURIComponent(cursor) : '')),
    createRoom: (input = {}) => openRoom('', input),
    async match(options) {
      const credential = matchOwner ? await auth.forOwner(matchOwner) : await auth.current();
      matchOwner = { ...credential };
      const queue =
        gameId === 'skybound-odyssey' ||
        gameId === 'ashfall-front' ||
        gameId === 'vibeJam-myself-nullrange' ||
        gameId === 'chase-thief' ||
        gameId === 'travel-bund'
          ? {
              mode: options?.mode,
              version: multiplayerVersion,
              ...(options?.recover ? { recover: true } : {}),
            }
          : {};
      const room = await request(path + '/match', queue, credential);
      rememberRoom(room.code, credential);
      if (room.leaseId) roomLeases.set(room.code, room.leaseId);
      return room;
    },
    joinRoom: ({ code, password, createdAt, switchFrom }) => {
      const leaseId = roomLeases.get(switchFrom);
      if (switchFrom && !leaseId) return Promise.reject(failure('STALE_LEASE'));
      return openRoom('/join', {
        code,
        ...(password ? { password } : {}),
        ...(createdAt ? { createdAt } : {}),
        ...(switchFrom ? { switchFrom: { code: switchFrom, leaseId } } : {}),
      });
    },
    spectateRoom: ({ code, password }) =>
      roomRequest(code, 'spectate', password ? { password } : {}),
    connectRoom: ({ code }) => roomRequest(code, 'connect', {}),
    getRoom: ({ code }) => roomRequest(code, '', undefined),
    roomAction({ code, operation, body = {} }) {
      if (!['ready', 'leave', 'rematch', 'actions', 'role', 'initiative'].includes(operation))
        return Promise.reject(failure('INVALID_OPERATION'));
      return roomRequest(code, operation, body);
    },
    identity: async () => (await request(path)).identity,
    async nightPresence(expectedPlayerId, input = {}) {
      if (gameId !== 'night-overwatch') throw failure('GAME_UNAVAILABLE');
      const credential = await auth.current();
      if (expectedPlayerId && credential.playerId !== expectedPlayerId)
        throw failure('IDENTITY_CHANGED');
      const result = await request(path + '/presence', input, credential);
      if ((await auth.current()).playerId !== credential.playerId)
        throw failure('IDENTITY_CHANGED');
      return result;
    },
    async nightSocial(input, expectedPlayerId) {
      if (gameId !== 'night-overwatch') throw failure('GAME_UNAVAILABLE');
      const credential = await auth.current();
      if (expectedPlayerId && credential.playerId !== expectedPlayerId)
        throw failure('IDENTITY_CHANGED');
      const result = await request(path + '/social', input, credential);
      if ((await auth.current()).playerId !== credential.playerId)
        throw failure('IDENTITY_CHANGED');
      return result;
    },
    nightChat: ({ cursor, waitMs = 0, direct = false, peer, before } = {}, expectedPlayerId) =>
      nightChatRequest(
        '?' +
          Object.entries({
            ...(cursor ? { cursor } : {}),
            waitMs: String(waitMs),
            ...(direct ? { direct: '1' } : {}),
            ...(peer ? { peer } : {}),
            ...(before ? { before } : {}),
          })
            .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
            .join('&'),
        undefined,
        expectedPlayerId,
      ),
    sendNightChat: (input, expectedPlayerId) =>
      nightChatRequest('?direct=1', input, expectedPlayerId),
    reportNightChat: (input, expectedPlayerId) =>
      nightChatRequest('/report', input, expectedPlayerId),
    async nightAssets(expectedPlayerId) {
      if (gameId !== 'night-overwatch') throw failure('GAME_UNAVAILABLE');
      const credential = await auth.current();
      if (expectedPlayerId && credential.playerId !== expectedPlayerId)
        throw failure('IDENTITY_CHANGED');
      const result = await request(path + '/assets', undefined, credential);
      if (result.playerId !== credential.playerId) throw failure('IDENTITY_CHANGED');
      return result;
    },
    async nightAssetCommand(command, expectedPlayerId) {
      if (gameId !== 'night-overwatch') throw failure('GAME_UNAVAILABLE');
      if (command.kind === 'dev-adjust')
        return adjustDevelopmentAssets(
          {
            requestId: command.requestId,
            deltas: { coins: command.coinsDelta ?? 0, xp: command.xpDelta ?? 0 },
          },
          expectedPlayerId,
        );
      const credential = await auth.current();
      if (expectedPlayerId && credential.playerId !== expectedPlayerId)
        throw failure('IDENTITY_CHANGED');
      const result = await request(path + '/assets', command, credential);
      if (
        (await auth.current()).playerId !== credential.playerId ||
        result.playerId !== credential.playerId
      )
        throw failure('IDENTITY_CHANGED');
      return result;
    },
    listBoards: async () => (await request(path)).boards,
    leaderboard: ({ boardId, ruleVersion }) =>
      request(
        path +
          '/leaderboards/' +
          encodeURIComponent(boardId) +
          (ruleVersion ? '?ruleVersion=' + encodeURIComponent(ruleVersion) : ''),
      ),
    async startRun({ mode, levelId, requestId, playerId, offline, version = ruleVersion }) {
      if (
        typeof version !== 'string' ||
        !/^[A-Za-z0-9][A-Za-z0-9._-]{0,99}$/.test(version) ||
        (gameId !== 'night-overwatch' && version !== ruleVersion)
      )
        throw failure('RULE_VERSION_CHANGED');
      const credential = await auth.current();
      if (playerId && credential.playerId !== playerId) throw failure('IDENTITY_CHANGED');
      const run = await request(
        path + '/runs',
        {
          board: mode,
          version,
          ...(levelId ? { levelId } : {}),
          ...(requestId ? { requestId } : {}),
          ...(offline ? { offline } : {}),
        },
        credential,
      );
      if (run?.version !== version) throw failure('RULE_VERSION_CHANGED');
      owners.set(run.id, { ...credential });
      while (owners.size > 4) owners.delete(owners.keys().next().value);
      return { ...run, playerId: credential.playerId };
    },
    async getRun({ runId, playerId, version = ruleVersion }) {
      if (gameId !== 'night-overwatch' && version !== ruleVersion)
        throw failure('RULE_VERSION_CHANGED');
      const credential = await auth.current();
      if (credential.playerId !== playerId) throw failure('IDENTITY_CHANGED');
      const run = await request(`${path}/runs/${encodeURIComponent(runId)}`, undefined, credential);
      if (
        run.game !== gameId ||
        (!run.settlement &&
          run.version !== version &&
          !(gameId === 'night-overwatch' && run.status === 'finished'))
      )
        throw failure('RULE_VERSION_CHANGED');
      owners.set(runId, { ...credential });
      return run;
    },
    resumeRun: async ({ runId }) =>
      request(`${path}/runs/${encodeURIComponent(runId)}/resume`, {}, await owner(runId)),
    appendFrames: async ({ runId, seq, frames }) =>
      request(
        `${path}/runs/${encodeURIComponent(runId)}/actions`,
        { seq, frames },
        await owner(runId),
      ),
    finishRun: async ({ runId, seq }) =>
      request(`${path}/runs/${encodeURIComponent(runId)}/finish`, { seq }, await owner(runId)),
    async cancelRun({ runId, playerId }) {
      const credential = playerId ? await auth.current() : await owner(runId);
      if (playerId && credential.playerId !== playerId) throw failure('IDENTITY_CHANGED');
      return request(`${path}/runs/${encodeURIComponent(runId)}/cancel`, {}, credential);
    },
    discardRun(id) {
      owners.delete(id);
    },
  };
}

// Each attempt has its own key; finished journals are immutable except for acknowledgements.
function createDurableRecorder(services, { storage, source = 'provided' }, onStatus, onSettled) {
  let storageDiagnostic = '';
  if (!storage && services.config.platform === 'h5') storage = globalThis.__nightStorage;
  if (storage?.source) source = storage.source;
  const safeMessage = (value) =>
    String(value ?? '')
      .replace(/[\r\n\t]/g, ' ')
      .replace(/https?:\/\/[^\s"'<>]+/gi, '[URL]')
      .replace(/[\[{][\s\S]*/g, '[details omitted]')
      .replace(/Bearer\s+\S+/gi, 'Bearer [redacted]')
      .replace(
        /((?:(?:access|refresh|player)[-_ ]?)?token|authorization|cookie|password|secret|api[-_ ]?key|session[-_ ]?id|player[-_ ]?id|request[-_ ]?id)\s*[:=]\s*(?:"[^"]*"|'[^']*'|[^\s,;]+)/gi,
        '$1=[redacted]',
      )
      .replace(/night-pending-run-v1:[^\s]+/g, '[journal key]')
      .replace(/[A-Za-z0-9_+/=.-]{28,}/g, '[opaque value]')
      .slice(0, 320);
  const safeName = (value) =>
    typeof value === 'number' && Number.isFinite(value)
      ? String(value)
      : /^[A-Za-z][A-Za-z0-9_.-]{0,63}$/.test(String(value || ''))
        ? safeMessage(value)
        : 'unknown';
  const bytes = (value) =>
    typeof value === 'string'
      ? [...value].reduce((total, c) => {
          const point = c.codePointAt(0);
          return total + (point < 128 ? 1 : point < 2048 ? 2 : point < 65536 ? 3 : 4);
        }, 0)
      : 0;
  const describeError = (error) =>
    `name=${safeName(error?.name || 'Error')} code=${safeName(error?.code)}\nmessage=${safeMessage(error?.message || 'Storage operation failed')}`;
  function diagnose(stage, error, details = '') {
    const methods = ['getItem', 'setItem', 'removeItem', 'key']
      .map((method) => {
        try {
          return `${method}=${typeof storage?.[method]}`;
        } catch {
          return `${method}=throws`;
        }
      })
      .join(' ');
    let length;
    try {
      const value = storage?.length;
      length =
        typeof value === 'number' && Number.isFinite(value) ? `number:${value}` : typeof value;
    } catch {
      length = 'throws';
    }
    storageDiagnostic = `stage=${stage}\nsource=${['indexedDB', 'window.localStorage', 'cocos.localStorage', 'provided'].includes(source) ? source : 'provided'}\n${describeError(error)}\n${methods}\nlength=${length}${details ? '\n' + details : ''}`;
  }
  function access(stage, operation, details = '') {
    try {
      return operation();
    } catch (error) {
      diagnose(stage, error, details);
      throw error;
    }
  }
  const getStored = (name) => access('get', () => storage.getItem(name));
  const setStored = (name, value) =>
    access('set', () => storage.setItem(name, value), `writeBytes=${bytes(value)}`);
  const removeStored = (name) => access('remove', () => storage.removeItem(name));
  function verifyStored(name, expected) {
    const actual = access('readback', () => storage.getItem(name), `writeBytes=${bytes(expected)}`);
    if (actual !== expected) {
      const error = failure('STORAGE_UNAVAILABLE', 'Storage readback does not match written data');
      diagnose(
        'readback',
        error,
        `writeBytes=${bytes(expected)} actualType=${actual === null ? 'null' : typeof actual} readBytes=${bytes(actual)} matches=false`,
      );
      return false;
    }
    return true;
  }
  function canPersist() {
    try {
      if (
        typeof storage.key === 'function' &&
        typeof storage.removeItem === 'function' &&
        Number.isInteger(storage.length)
      )
        return true;
      throw Error('Storage enumeration or removal capability is unavailable');
    } catch (error) {
      diagnose('capability', error);
      return false;
    }
  }
  const scope =
    services.authority ||
    JSON.stringify([
      services.config.apiUrl,
      services.config.platform,
      services.config.appId,
      services.config.game,
    ]);
  const scopes = new Set([scope]);
  if (
    services.config.platform === 'h5' &&
    services.config.identityProvider === 'taptap' &&
    services.legacyGuestAuthority
  )
    scopes.add(services.legacyGuestAuthority);
  const prefix = (value) => 'night-pending-run-v1:' + encodeURIComponent(value) + ':';
  const working = new Map(),
    retries = new Map();
  const persisted = new WeakSet(),
    volatile = new Set(), // Keep unsaved records reachable until a committed save or receipt.
    attempts = new WeakMap();
  let active,
    status = 'local',
    generation = 0,
    recovering,
    pending = 0;
  const report = (value) => {
    status = value;
    onStatus(value);
  };
  const key = (run) => prefix(run.scope) + run.requestId;
  const currentRun = (run) =>
    (!active || active === run) && (!attempts.has(run) || attempts.get(run) === generation);
  const resultStatus = (result) =>
    result.accepted
      ? result.offline
        ? 'offline-finished'
        : result.fastestEligible === false
          ? 'assisted'
          : 'finished'
      : ['RUN_EXPIRED', 'RUN_FINISHED'].includes(result.reason)
        ? 'expired'
        : 'local';
  function confirmed(run, result) {
    run.synced = true;
    run.result = result;
    volatile.delete(run);
    retries.delete(key(run));
    if (currentRun(run)) report(resultStatus(result));
    // A run finished offline is usually settled after the player has left its result screen.
    if (run.offline)
      try {
        onSettled({ playerId: run.playerId, runId: run.id, result, active: active === run });
      } catch {
        /* Notification only. */
      }
  }
  function compact(run) {
    // Keep absolute sequence numbers and every unconfirmed batch for idempotent retries.
    for (let i = 0; i < run.acked; i++) run.batches[i] = null;
  }
  function readAcknowledgement(name) {
    const serialized = getStored(name + ':synced');
    if (!serialized) return;
    const done = JSON.parse(serialized);
    if (
      done?.schema !== 1 ||
      done.synced !== true ||
      typeof done.requestId !== 'string' ||
      !name.endsWith(':' + done.requestId) ||
      typeof done.playerId !== 'string' ||
      typeof done.id !== 'string' ||
      typeof done.result?.accepted !== 'boolean'
    )
      throw failure('INVALID_JOURNAL');
    return { serialized, done };
  }
  function cleanAcknowledged(name) {
    const acknowledgement = readAcknowledgement(name);
    if (!acknowledgement) return false;
    const { done } = acknowledgement;
    if (
      active &&
      key(active) === name &&
      (done.playerId !== active.playerId || (active.id && done.id !== active.id))
    )
      throw failure('INVALID_JOURNAL');
    retries.delete(name);
    services.discardRun?.(done.id);
    if (!active || key(active) === name) {
      if (active) {
        active.id = done.id;
        confirmed(active, done.result);
      } else report(resultStatus(done.result));
    }
    // A valid acknowledgement already prevents replay. Cleanup is best effort;
    // Cocos/platform storage may return an empty string for an absent key.
    try {
      removeStored(name);
    } catch {
      /* Retry cleanup on recovery. */
    }
    return true;
  }
  async function reclaimAcknowledgement(name) {
    if ((active && key(active) === name) || working.has(name)) return;
    try {
      // A null mirror is not proof that the journal deletion has committed.
      if (storage.flush) await storage.flush();
      if ((active && key(active) === name) || working.has(name)) return;
      const acknowledgement = readAcknowledgement(name);
      if (!acknowledgement || getStored(name)) return;
      const { serialized, done } = acknowledgement;
      const now = Date.now();
      if (!Number.isFinite(done.at) || done.at < 0 || done.at > now || now - done.at < 7 * 86400000)
        return;
      const receiptKey = name + ':synced';
      // Recent receipts stop stale tabs immediately; older runs remain terminal on the server.
      if (storage.compareAndSet) await storage.compareAndSet(receiptKey, serialized, null);
      else if (getStored(receiptKey) === serialized) {
        // Native Storage is synchronous; keep the comparison and removal in the same turn.
        removeStored(receiptKey);
        if (getStored(receiptKey)) return;
      }
    } catch {
      /* Cache cleanup is optional; preserve the receipt when storage cannot confirm removal. */
    }
  }
  function save(run, online = false) {
    try {
      const stored = getStored(key(run));
      if (stored && JSON.parse(stored).cancelPending) run.cancelPending = true;
      if (run.abandoned && !run.cancelPending) {
        removeStored(key(run));
        return false;
      }
      if (cleanAcknowledged(key(run))) {
        run.synced = true;
        return true;
      }
      compact(run);
      const serialized = JSON.stringify(run);
      let writeFailed = false;
      try {
        setStored(key(run), serialized);
      } catch {
        writeFailed = true;
      }
      // Another tab may acknowledge even while our write fails.
      if (cleanAcknowledged(key(run))) {
        run.synced = true;
        return true;
      }
      if (!writeFailed && !verifyStored(key(run), serialized)) writeFailed = true;
      if (writeFailed) {
        volatile.add(run);
        if (currentRun(run) && !run.synced) report('storage-unavailable');
        // Never bypass the first durable save. Existing complete in-memory input
        // can still be uploaded online; it must not be advertised as safely cached.
        return online && persisted.has(run);
      }
      if (!storage.flush) {
        persisted.add(run);
        volatile.delete(run);
        if (currentRun(run)) storageDiagnostic = '';
      } else {
        void storage.flush().catch((error) => {
          if (currentRun(run)) diagnose('commit', error);
          volatile.add(run);
          if (currentRun(run) && !run.synced) report('storage-unavailable');
        });
      }
      return true;
    } catch (error) {
      if (error instanceof SyntaxError || error?.code === 'INVALID_JOURNAL')
        diagnose('journal-parse', {
          name: error.name,
          code: error.code,
          message: 'Stored journal or acknowledgement is invalid',
        });
      if (currentRun(run) && !run.synced) report('storage-unavailable');
      return false;
    }
  }
  async function saveCommitted(run, online = false) {
    try {
      if (storage.refresh) await storage.refresh();
    } catch (error) {
      if (currentRun(run)) diagnose('refresh', error);
      if (currentRun(run) && !run.synced) report('storage-unavailable');
      return false;
    }
    if (!save(run, online)) return false;
    try {
      if (storage.flush) await storage.flush();
    } catch (error) {
      if (currentRun(run)) diagnose('commit', error);
      volatile.add(run);
      if (currentRun(run) && !run.synced) report('storage-unavailable');
      return online && persisted.has(run);
    }
    persisted.add(run);
    volatile.delete(run);
    if (currentRun(run)) storageDiagnostic = '';
    return true;
  }
  function read(name) {
    if (cleanAcknowledged(name)) return null;
    const run = JSON.parse(getStored(name));
    if (run?.synced) return null;
    const validFrame = (frame) =>
      frame &&
      Number.isInteger(frame.ticks) &&
      frame.ticks >= 0 &&
      frame.ticks <= 600 &&
      frame.input &&
      typeof frame.input === 'object' &&
      !Array.isArray(frame.input);
    if (
      run?.schema !== 1 ||
      name !== key(run) ||
      !scopes.has(run.scope) ||
      typeof run.requestId !== 'string' ||
      !run.requestId ||
      typeof run.playerId !== 'string' ||
      (!run.playerId && run.offline !== true) ||
      (run.offline === true &&
        (!run.loadout || typeof run.loadout !== 'object' || !Array.isArray(run.loadout.effects))) ||
      typeof run.version !== 'string' ||
      !run.version ||
      typeof run.mode !== 'string' ||
      !run.mode ||
      (run.levelId !== undefined && typeof run.levelId !== 'string') ||
      (run.id !== undefined && typeof run.id !== 'string') ||
      typeof run.finishing !== 'boolean' ||
      ['abandoned', 'cancelPending', 'startAttempted', 'offline'].some(
        (field) => run[field] !== undefined && typeof run[field] !== 'boolean',
      ) ||
      !Array.isArray(run.batches) ||
      !Array.isArray(run.tail) ||
      run.tail.length > 500 ||
      run.tail.some((frame) => !validFrame(frame)) ||
      !Number.isInteger(run.acked) ||
      run.acked < 0 ||
      run.acked > run.batches.length ||
      run.batches.some(
        (batch, index) =>
          !(batch === null && index < run.acked) &&
          (!Array.isArray(batch) ||
            !batch.length ||
            batch.length > 500 ||
            batch.some((frame) => !validFrame(frame))),
      )
    )
      throw failure('INVALID_JOURNAL');
    compact(run);
    persisted.add(run);
    return run;
  }
  function seal(run) {
    if (run.tail.length) {
      run.batches.push(run.tail);
      run.tail = [];
    }
    return save(run);
  }
  function failed(run, error) {
    if (run.synced) return;
    // Offline journals wait through any connectivity or host-login failure; only a
    // definitive server or journal rejection needs the player's attention.
    const transient = run.offline
      ? ![
          'INVALID_JOURNAL',
          'INVALID_LOADOUT',
          'INVALID_SETTLEMENT',
          'INVALID_INPUT',
          'INVALID_LEVEL',
          'ILLEGAL_ACTION',
          'SEQUENCE_CONFLICT',
          'REQUEST_ID_CONFLICT',
        ].includes(error?.code)
      : [
          'SERVICE_UNAVAILABLE',
          'RATE_LIMITED',
          'RUN_AHEAD_OF_TIME',
          'RUN_EXPIRED',
          'SESSION_EXPIRED',
        ].includes(error?.code);
    const previous = retries.get(key(run));
    const delay = transient ? Math.min(60000, (previous?.delay || 1000) * 2) : 60000;
    retries.set(key(run), { delay, at: Date.now() + delay });
    if (currentRun(run))
      report(
        error?.code === 'STORAGE_UNAVAILABLE'
          ? 'storage-unavailable'
          : updateRequired(error?.code)
            ? 'update-required'
            : error?.code === 'IDENTITY_CHANGED'
              ? 'identity-changed'
              : volatile.has(run)
                ? 'storage-unavailable'
                : transient
                  ? run.offline
                    ? 'offline'
                    : 'pending-sync'
                  : 'needs-attention',
      );
  }
  async function acknowledge(run, result) {
    // The caller has verified the server run and receipt. Local persistence
    // failure cannot turn that authoritative reward back into an unknown result.
    confirmed(run, result);
    const done = {
      schema: 1,
      synced: true,
      requestId: run.requestId,
      playerId: run.playerId,
      id: run.id,
      at: Date.now(),
      result,
    };
    const serialized = JSON.stringify(done);
    try {
      setStored(key(run) + ':synced', serialized);
      if (storage.flush) await storage.flush();
      if (!verifyStored(key(run) + ':synced', serialized)) throw failure('STORAGE_UNAVAILABLE');
    } catch {
      return;
    }
    try {
      cleanAcknowledged(key(run));
      if (storage.flush) await storage.flush();
    } catch {
      /* The verified server receipt remains authoritative. */
    }
  }
  async function cancelPending(run) {
    if (!(await saveCommitted(run, true)) || run.synced) return true;
    if (!run.cancelPending) return false;
    if (!run.id) {
      if (!run.startAttempted) {
        removeStored(key(run));
        run.synced = true;
        return true;
      }
      const created = await services.startRun(startInput(run));
      run.id = created.id;
      if (!(await saveCommitted(run, true)) || run.synced) return true;
    }
    const result = await services.cancelRun({ runId: run.id, playerId: run.playerId });
    await acknowledge(
      run,
      typeof result?.accepted === 'boolean' ? result : { accepted: false, reason: 'CANCELLED' },
    );
    return true;
  }
  function uuid() {
    const bytes = new Uint8Array(16);
    if (globalThis.crypto?.getRandomValues) globalThis.crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    bytes[6] = (bytes[6] & 15) | 64;
    bytes[8] = (bytes[8] & 63) | 128;
    const hex = Array.from(bytes, (n) => n.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  const startInput = (run) => ({
    version: run.version,
    mode: run.mode,
    levelId: run.levelId,
    requestId: run.requestId,
    playerId: run.playerId,
    ...(run.offline ? { offline: { loadout: run.loadout } } : {}),
  });
  function synchronize(run) {
    if (working.has(key(run))) return working.get(key(run));
    if ((retries.get(key(run))?.at || 0) > Date.now()) return Promise.resolve(null);
    const operation = (async () => {
      try {
        if (run.synced) {
          if (run.result) await acknowledge(run, run.result);
          return null;
        }
        // An offline run started without a confirmed pilot belongs to the first one signed in here.
        if (!run.playerId) {
          run.playerId = (await services.session()).playerId;
          if (!(await saveCommitted(run, true)) || run.synced) return null;
        }
        if (run.scope !== scope && (await services.session()).playerId !== run.playerId)
          throw failure('IDENTITY_CHANGED');
        if (!(await saveCommitted(run, true))) return null;
        if (run.synced) return null;
        if (await cancelPending(run)) return null;
        if (!run.id) {
          run.startAttempted = true;
          if (!(await saveCommitted(run)) || run.synced) return null;
          const created = await services.startRun(startInput(run));
          run.id = created.id;
          if (created.loadout) run.loadout = created.loadout;
          if (!(await saveCommitted(run, true)) || run.synced) return null;
          if (await cancelPending(run)) return null;
        }
        let remote = await services.getRun({
          runId: run.id,
          playerId: run.playerId,
          version: run.version,
        });
        if (await cancelPending(run)) return null;
        if (
          run.loadout &&
          remote.loadout &&
          JSON.stringify(run.loadout) !== JSON.stringify(remote.loadout)
        )
          throw failure('INVALID_JOURNAL');
        if (!(await saveCommitted(run, true)) || run.synced) return null;
        if (
          remote.id !== run.id ||
          remote.board !== run.mode ||
          remote.levelId !== run.levelId ||
          remote.version !== run.version
        )
          throw failure('INVALID_JOURNAL');
        if (remote.status === 'finished' && !remote.settlement) {
          await acknowledge(run, { accepted: false, reason: 'RUN_FINISHED' });
          return null;
        }
        if (remote.settlement) {
          if (typeof remote.settlement.accepted !== 'boolean') throw failure('INVALID_SETTLEMENT');
          await acknowledge(run, remote.settlement);
          return remote.settlement;
        }
        if (remote.seq < run.acked || remote.seq > run.batches.length)
          throw failure('SEQUENCE_CONFLICT');
        if (remote.status === 'active' && remote.expiresAt <= Date.now()) {
          remote = await services.resumeRun({ runId: run.id });
          if (!(await saveCommitted(run, true)) || run.synced) return null;
          if (await cancelPending(run)) return null;
        }
        // Replay the original unconfirmed batch even when the server sequence is ahead.
        while (run.acked < run.batches.length) {
          const seq = run.acked + 1;
          await services.appendFrames({ runId: run.id, seq, frames: run.batches[seq - 1] });
          if (await cancelPending(run)) return null;
          run.acked = seq;
          compact(run);
          if (!(await saveCommitted(run, true)) || run.synced) return null;
        }
        if (run.finishing) {
          const result =
            remote.settlement || (await services.finishRun({ runId: run.id, seq: run.acked }));
          if (!result || typeof result.accepted !== 'boolean') throw failure('INVALID_SETTLEMENT');
          await acknowledge(run, result);
          return result;
        }
        retries.delete(key(run));
        if (active === run) report(volatile.has(run) ? 'storage-unavailable' : 'recording');
        return null;
      } catch (error) {
        const stopRecovery = async () => {
          try {
            if (storage.refresh) await storage.refresh();
            if (run.synced) return true;
            if (!cleanAcknowledged(key(run))) return false;
            run.synced = true;
            return true;
          } catch (storageError) {
            if (currentRun(run))
              report(
                storageError instanceof SyntaxError || storageError?.code === 'INVALID_JOURNAL'
                  ? 'needs-attention'
                  : 'storage-unavailable',
              );
            return true;
          }
        };
        // A different tab can settle while this request is pending, including
        // when the request rejects. Never resume or downgrade a confirmed run.
        if (await stopRecovery()) return null;
        let cause = error;
        if (['RUN_EXPIRED', 'RUN_FINISHED'].includes(error?.code) && run.id) {
          try {
            // Server errors are authoritative; the local clock alone cannot discard input.
            // Re-read first so a concurrent successful finish always takes precedence.
            const remote = await services.getRun({
              runId: run.id,
              playerId: run.playerId,
              version: run.version,
            });
            if (await stopRecovery()) return null;
            if (
              remote.id !== run.id ||
              remote.board !== run.mode ||
              remote.levelId !== run.levelId ||
              remote.version !== run.version
            )
              throw failure('INVALID_JOURNAL');
            if (remote.settlement && typeof remote.settlement.accepted !== 'boolean')
              throw failure('INVALID_SETTLEMENT');
            await acknowledge(run, remote.settlement || { accepted: false, reason: error.code });
            return remote.settlement || null;
          } catch (confirmationError) {
            cause = confirmationError;
          }
          if (await stopRecovery()) return null;
        }
        failed(run, cause);
        return null;
      }
    })().finally(() => working.delete(key(run)));
    working.set(key(run), operation);
    return operation;
  }
  function invalidate(reason = 'local') {
    generation++;
    if (active && !active.synced) {
      seal(active);
      // An interrupted, unfinished mission is not a completion claim.
      if (!active.finishing) {
        active.abandoned = true;
        active.cancelPending = !!(active.startAttempted || active.id);
        save(active);
        if (active.cancelPending) void synchronize(active);
      }
    }
    active = undefined;
    report(reason === 'practice' ? 'practice' : 'local');
  }
  const recorder = {
    get storageDiagnostic() {
      return storageDiagnostic;
    },
    get status() {
      return status;
    },
    get pending() {
      return pending;
    },
    get settlement() {
      return active?.synced && active.result
        ? { playerId: active.playerId, runId: active.id, result: active.result }
        : undefined;
    },
    async start({ mode, levelId, practice = false }) {
      storageDiagnostic = '';
      invalidate(practice ? 'practice' : 'local');
      if (practice) return null;
      const ownGeneration = generation;
      report('connecting');
      try {
        let credential, deferred;
        try {
          credential = await services.session();
        } catch (error) {
          if (!['SERVICE_UNAVAILABLE', 'RATE_LIMITED'].includes(error?.code)) throw error;
          credential = services.savedOwner?.();
          if (!credential) throw error;
          deferred = error;
        }
        if (generation !== ownGeneration) return null;
        const run = {
          schema: 1,
          scope,
          version: services.ruleVersion,
          playerId: credential.playerId,
          requestId: uuid(),
          mode,
          levelId,
          batches: [],
          tail: [],
          acked: 0,
          finishing: false,
          savedAt: Date.now(),
        };
        attempts.set(run, ownGeneration);
        const saved = canPersist() && (await saveCommitted(run));
        if (generation !== ownGeneration) {
          run.abandoned = true;
          save(run);
          return null;
        }
        if (!saved) {
          report('storage-unavailable');
          return null;
        }
        active = run;
        if (deferred) failed(run, deferred);
        else await synchronize(run);
        return generation === ownGeneration ? run : null;
      } catch (error) {
        if (generation === ownGeneration && error?.code === 'STORAGE_UNAVAILABLE')
          diagnose('initialize', error);
        if (generation === ownGeneration)
          report(
            error?.code === 'STORAGE_UNAVAILABLE'
              ? 'storage-unavailable'
              : updateRequired(error?.code)
                ? 'update-required'
                : error?.code === 'IDENTITY_CHANGED'
                  ? 'identity-changed'
                  : 'unavailable',
          );
        return null;
      }
    },
    /** Journal a run while the service is unreachable; it is created and settled on a later sync. */
    async startOffline({ mode, levelId, loadout }) {
      storageDiagnostic = '';
      invalidate('local');
      const ownGeneration = generation;
      const run = {
        schema: 1,
        scope,
        version: services.ruleVersion,
        playerId: services.savedOwner?.()?.playerId || '',
        requestId: uuid(),
        mode,
        levelId,
        offline: true,
        loadout: {
          version: loadout.version,
          level: loadout.level,
          effects: [...loadout.effects],
          skipped: [],
        },
        batches: [],
        tail: [],
        acked: 0,
        finishing: false,
        savedAt: Date.now(),
      };
      attempts.set(run, ownGeneration);
      const saved = canPersist() && (await saveCommitted(run));
      if (generation !== ownGeneration) {
        run.abandoned = true;
        save(run);
        return null;
      }
      if (!saved) {
        report('storage-unavailable');
        return null;
      }
      active = run;
      report('offline');
      return run;
    },
    record(input, ticks = 1) {
      const run = active;
      if (!run || run.finishing || run.abandoned || run.cancelPending || run.synced) return;
      if (!Number.isInteger(ticks) || ticks < 0 || ticks > 600) {
        report('needs-attention');
        return;
      }
      const encoded = JSON.stringify(input),
        previous = run.tail.at(-1);
      if (
        ticks > 0 &&
        previous &&
        previous.ticks + ticks <= 600 &&
        JSON.stringify(previous.input) === encoded
      )
        previous.ticks += ticks;
      else run.tail.push({ ticks, input: JSON.parse(encoded) });
      if (run.tail.length >= 500 || run.tail.reduce((sum, frame) => sum + frame.ticks, 0) >= 600) {
        seal(run);
        void synchronize(run);
      } else if (Date.now() - run.savedAt >= 1000) {
        run.savedAt = Date.now();
        save(run);
      }
    },
    async finish() {
      const run = active;
      if (!run || run.synced || run.abandoned || run.cancelPending) return null;
      run.finishing = true;
      seal(run);
      if (run.synced) return null;
      report(volatile.has(run) ? 'storage-unavailable' : 'pending-sync');
      if (working.has(key(run))) await working.get(key(run));
      return run.synced ? null : synchronize(run);
    },
    persist() {
      if (active && !active.synced) save(active);
    },
    async saveForReentry() {
      if (status === 'needs-attention') return false;
      // Commit every volatile journal, including an earlier finish still awaiting its receipt.
      for (const run of new Set([...volatile, ...(active ? [active] : [])]))
        if (!run.synced && !(await saveCommitted(run))) return false;
      try {
        await storage.flush?.();
        return true;
      } catch {
        return false;
      }
    },
    recover() {
      if (recovering) return recovering;
      recovering = (async () => {
        pending = 0;
        try {
          if (storage.refresh) await storage.refresh();
          const names = access('enumerate', () =>
            Array.from({ length: storage.length }, (_, i) => storage.key(i)),
          );
          for (const name of names) {
            if (!name || ![...scopes].some((value) => name.startsWith(prefix(value)))) continue;
            if (name.endsWith(':synced')) {
              await reclaimAcknowledgement(name.slice(0, -':synced'.length));
              continue;
            }
            let run;
            try {
              run = read(name);
            } catch (error) {
              if (!active || (key(active) === name && !active.synced))
                report(
                  error instanceof SyntaxError || error?.code === 'INVALID_JOURNAL'
                    ? 'needs-attention'
                    : 'storage-unavailable',
                );
              continue;
            }
            if (!run || (run.abandoned && !run.cancelPending)) continue;
            if (active && key(run) === key(active)) run = active;
            if (!run.finishing && !run.cancelPending && run !== active) {
              if (
                run.scope === scope &&
                Number.isFinite(run.savedAt) &&
                Date.now() - run.savedAt > 86400000
              )
                removeStored(name);
              continue;
            }
            pending++;
            await synchronize(run);
            if (run.synced) pending--;
          }
        } catch {
          if (!active?.synced) report('storage-unavailable');
        }
      })().finally(() => {
        recovering = undefined;
      });
      return recovering;
    },
    invalidate,
  };
  return recorder;
}

/** Bounded live journal: acknowledged input is discarded; each retry keeps its original sequence. */
export function createRunRecorder(
  services,
  { onStatus = () => {}, onSettled = () => {}, startTimeoutMs = 1500, durable } = {},
) {
  if (durable && services.config?.game === 'night-overwatch')
    return createDurableRecorder(services, durable, onStatus, onSettled);
  let generation = 0,
    active = null,
    status = 'local';
  const draining = new Set();
  const report = (value) => {
    status = value;
    onStatus(value);
  };
  const current = (run) => active === run && run.generation === generation;
  const live = (run) => current(run) || draining.has(run);
  function clear(run) {
    run.frames = [];
    run.bufferTicks = 0;
    run.bufferFrames = 0;
    services.discardRun?.(run.id);
    draining.delete(run);
  }
  function invalidate(reason = 'local') {
    generation++;
    if (active?.finishing && !active.settled) {
      draining.add(active);
      if (draining.size > 2) clear(draining.values().next().value);
    } else if (active) clear(active);
    active = null;
    report(reason === 'practice' ? 'practice' : 'local');
  }
  function unavailable(run) {
    if (!live(run)) return;
    const visible = current(run);
    clear(run);
    if (visible) {
      active = null;
      report('unavailable');
    }
  }
  async function retry(operation) {
    try {
      return await operation();
    } catch (error) {
      if (!['SERVICE_UNAVAILABLE', 'RATE_LIMITED'].includes(error.code)) throw error;
      return operation();
    }
  }
  function flush(run) {
    if (run.inflight) return run.inflight;
    if (!live(run) || !run.frames.length) return Promise.resolve();
    const frames = [];
    let ticks = 0;
    while (run.frames.length && frames.length < 500 && ticks + run.frames[0].ticks <= 2400) {
      const frame = run.frames.shift();
      frames.push(frame);
      ticks += frame.ticks;
    }
    const seq = run.seq + 1;
    run.inflight = (async () => {
      try {
        await retry(() => services.appendFrames({ runId: run.id, seq, frames }));
        if (!live(run)) return;
        run.seq = seq;
        run.bufferTicks -= ticks;
        run.bufferFrames -= frames.length;
      } catch {
        unavailable(run);
      }
    })().finally(() => {
      run.inflight = null;
      if (current(run) && !run.finishing && (run.bufferTicks >= 600 || run.bufferFrames >= 500))
        void flush(run);
    });
    return run.inflight;
  }
  return {
    get status() {
      return status;
    },
    async start({ mode, levelId, practice = false }) {
      invalidate(practice ? 'practice' : 'local');
      if (practice) return null;
      const ownGeneration = generation;
      report('connecting');
      let timer,
        expired = false,
        failureStatus = 'unavailable';
      const pending = Promise.resolve()
        .then(() => services.startRun({ mode, levelId }))
        .then((run) => {
          if (expired || ownGeneration !== generation) {
            services.discardRun?.(run?.id);
            return null;
          }
          return run;
        })
        .catch((error) => {
          // Pre-handshake servers reject the version field through their strict input schema.
          if (updateRequired(error?.code) || error?.code === 'INVALID_INPUT')
            failureStatus = 'update-required';
          return null;
        });
      const run = await Promise.race([
        pending,
        new Promise((resolve) => {
          timer = setTimeout(() => {
            expired = true;
            resolve(null);
          }, startTimeoutMs);
        }),
      ]);
      clearTimeout(timer);
      if (ownGeneration !== generation) return null;
      if (!run) {
        report(failureStatus);
        return null;
      }
      active = {
        ...run,
        generation,
        frames: [],
        bufferTicks: 0,
        bufferFrames: 0,
        seq: run.seq || 0,
        inflight: null,
        finishing: false,
        completion: null,
      };
      report('recording');
      return run;
    },
    record(input, ticks = 1) {
      const run = active;
      if (!run || run.finishing) return;
      if (!Number.isInteger(ticks) || ticks < 0 || ticks > 600) {
        unavailable(run);
        return;
      }
      const encoded = JSON.stringify(input);
      const previous = run.frames.at(-1);
      // Discrete operations must never be coalesced: rotation/brake/launch apply exactly once.
      if (
        ticks > 0 &&
        previous &&
        !('rotation' in input || 'brake' in input || 'launch' in input) &&
        previous.ticks + ticks <= 600 &&
        JSON.stringify(previous.input) === encoded
      )
        previous.ticks += ticks;
      else {
        run.frames.push({ ticks, input: JSON.parse(encoded) });
        run.bufferFrames++;
      }
      run.bufferTicks += ticks;
      if (run.bufferTicks > 4800 || run.bufferFrames > 2400) {
        unavailable(run);
        return;
      }
      if (run.bufferTicks >= 600 || run.bufferFrames >= 500) void flush(run);
    },
    finish() {
      const run = active;
      if (!run) return Promise.resolve(null);
      if (run.completion) return run.completion;
      run.finishing = true;
      report('syncing');
      run.completion = (async () => {
        while (live(run) && (run.inflight || run.frames.length)) await flush(run);
        if (!live(run)) return null;
        try {
          const result = await retry(() => services.finishRun({ runId: run.id, seq: run.seq }));
          if (!live(run)) return null;
          if (current(run)) report(result.accepted ? 'finished' : 'local');
          run.settled = true;
          clear(run);
          return result;
        } catch {
          unavailable(run);
          return null;
        }
      })();
      return run.completion;
    },
    invalidate,
  };
}
