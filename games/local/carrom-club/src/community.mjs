import { createFriendsClient } from './friends.mjs';

function requestId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (letter) => {
    const nibble = Math.floor(Math.random() * 16);
    return (letter === 'x' ? nibble : (nibble & 3) | 8).toString(16);
  });
}

export function createClubCommunity({ storage, onRoom, onError, host = globalThis } = {}) {
  const config = {
    ...host.__CARROM_COMPETITION_CONFIG__,
    ...host.__COMPETITION_CONFIG__,
    game: 'carrom-club',
  };
  const enabled =
    (config.enabled ?? config.competitionEnabled) !== false &&
    typeof host.__installCompetition === 'function';
  const client = async () => {
    if (!enabled) throw new Error('此版本未连接棋社服务');
    host.__installCompetition(config, config.platform === 'wechat' ? host.wx : undefined);
    return host.__competition;
  };
  const rooms = createFriendsClient({
    rulesRevision: 2,
    storage,
    onRoom,
    onError,
    loadClient: client,
  });
  const send = async (path, body) =>
    (await client()).request(
      '/carrom/club' + path,
      body === undefined ? undefined : { body: JSON.stringify(body) },
    );

  // Retain the key on transport failure so a retry after a lost receipt cannot duplicate a message.
  const pending = new Map();
  return {
    enabled,
    rooms,
    lobby: () => send(''),
    async wallet(action, id = '', at = Date.now()) {
      if (!action) return send('/wallet');
      const key = JSON.stringify(['wallet', action, id]);
      // Match the server's daily reset. A lost receipt from yesterday cannot settle today's spin.
      const prefix = ['draw', 'drawPaid', 'sign'].includes(action)
        ? new Date(at + 8 * 3600000).toISOString().slice(0, 10) + '/'
        : '';
      const saved = storage?.getItem(key) || pending.get(key);
      const operation = saved?.startsWith(prefix) ? saved.slice(prefix.length) : requestId();
      pending.set(key, prefix + operation);
      storage?.setItem(key, prefix + operation);
      const result = await send('/wallet', { action, id, requestId: operation });
      pending.delete(key);
      storage?.removeItem(key);
      return result;
    },
    startLesson: (body) => send('/lessons/start', body),
    finishLesson: (body) => send('/lessons/finish', body),
    presence: () => send('/presence', {}),
    rankings: (board, levelId) =>
      send(
        '/rankings?board=' +
          encodeURIComponent(board) +
          (levelId ? '&levelId=' + encodeURIComponent(levelId) : ''),
      ),
    emotes: (code) => send('/rooms/' + code + '/emotes'),
    react: (code, round, emote, id = requestId()) =>
      send('/rooms/' + code + '/emotes', { requestId: id, emote, round }),
    async post(text, recipientId, roomCode, sticker) {
      text = String(text).trim();
      if (!text || Array.from(text).length > 120) throw new Error('留言限 1–120 个字');
      const key = JSON.stringify([text, recipientId ?? null, roomCode ?? null, sticker ?? null]);
      const id = pending.get(key) ?? requestId();
      pending.set(key, id);
      try {
        const receipt = await send('/messages', {
          requestId: id,
          text,
          recipientId,
          roomCode,
          sticker,
        });
        pending.delete(key);
        return receipt;
      } catch (error) {
        if (error.code !== 'SERVICE_UNAVAILABLE') pending.delete(key);
        throw error;
      }
    },
    add: (playerId) => send('/friends', { playerId, action: 'request' }),
    respond: (playerId, accept) =>
      send('/friends', { playerId, action: accept ? 'accept' : 'decline' }),
    dispose: () => rooms.destroy(),
  };
}
