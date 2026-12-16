import { ROUTES } from './content.mjs';
export const GAME = 'skybound-odyssey';
export function invitation({ game, room, route } = {}) {
  if (game !== GAME || !!room === !!route) return null;
  if (typeof room === 'string' && /^[0-9A-F]{12}$/.test(room)) return { room };
  return ROUTES.some((r) => r.id === route) ? { route } : null;
}
export function invitationFromSearch(search) {
  if (search.length > 2048) return null;
  const q = new URLSearchParams(search);
  if (q.getAll('game').length !== 1 || q.getAll('room').length + q.getAll('route').length !== 1)
    return null;
  return invitation(Object.fromEntries(q));
}
export function inviteQuery(input) {
  const valid = invitation({ ...input, game: GAME });
  if (!valid) throw Error('无法分享这次邀请');
  return 'game=' + GAME + (valid.room ? '&room=' + valid.room : '&route=' + valid.route);
}
