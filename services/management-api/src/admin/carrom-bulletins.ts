import { isDeepStrictEqual } from 'node:util';
import { type BulletinGame, carromAnnouncementsSchema } from '@coffeeeeffoc/service-kit';
import { ControlError, type CarromBulletins } from './control-model.js';
import type { AdminSession } from './store.js';
import type { createControlActions } from './control-access.js';

import { groupedBulletins, isLinkedId, protectedRows } from './grouped-bulletins.js';

function validateDeadlines(
  items: CarromBulletins['draft'],
  published: CarromBulletins['published'],
  now: number,
) {
  for (const item of items) {
    if (!item.enabled || !item.compensation || item.compensation.claimUntil > now) continue;
    const previous = published.find((a) => a.id === item.id && a.enabled);
    // Existing expired grants must not prevent publishing another announcement.
    const old = previous?.compensation;
    // Going live can close the previous announcement at the new start time.
    const trimmed =
      item.endsAt === item.compensation.claimUntil && old && old.claimUntil > item.endsAt;
    if (
      !old ||
      old.coins !== item.compensation.coins ||
      (!trimmed && old.claimUntil !== item.compensation.claimUntil)
    )
      throw new ControlError('CARROM_DEADLINE_EXPIRED', 422);
  }
}

export function carromBulletinControl(
  { withPermission, audit }: ReturnType<typeof createControlActions>,
  now: () => number,
) {
  return {
    ...groupedBulletins({ withPermission, audit }, now, validateDeadlines),
    carromBulletins(session: AdminSession, game: BulletinGame = 'carrom-club') {
      return withPermission(session, 'control.read', (tx) => tx.carromBulletins(game));
    },
    writeCarromBulletins(
      session: AdminSession,
      expected: number,
      reason: string,
      draft?: CarromBulletins['draft'],
      game: BulletinGame = 'carrom-club',
    ) {
      const publish = draft === undefined;
      return withPermission(
        session,
        publish ? 'control.publish' : 'control.write',
        async (tx, actor) => {
          const current = await tx.carromBulletins(game);
          if (current.revision !== expected) throw new ControlError('VERSION_CONFLICT');
          const items = carromAnnouncementsSchema.parse(draft ?? current.draft);
          validateDeadlines(items, current.published, now());
          // A single-game editor may not split a linked draft or publish it by accident.
          const protectedIds = publish ? [] : protectedRows(current);
          const linked = (list: CarromBulletins['draft']) =>
            list
              .filter((row) => isLinkedId(row.id) || protectedIds.includes(row.id))
              .sort((a, b) => a.id.localeCompare(b.id));
          if (
            !isDeepStrictEqual(linked(items), linked(publish ? current.published : current.draft))
          )
            throw new ControlError('LINKED_NOTICE_REQUIRED');
          if (!(await tx.writeCarromBulletins(expected, publish ? undefined : items, game)))
            throw new ControlError('VERSION_CONFLICT');
          await audit(
            tx,
            actor,
            publish ? 'carrom.announcements.publish' : 'carrom.announcements.draft',
            game,
            {
              reason,
              revision: expected + 1,
              grants: items
                .filter((a) => a.enabled && a.compensation)
                .map((a) => ({ id: a.id, ...a.compensation })),
            },
          );
          return tx.carromBulletins(game);
        },
      );
    },
  };
}
