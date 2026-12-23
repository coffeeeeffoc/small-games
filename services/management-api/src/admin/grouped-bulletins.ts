import { isDeepStrictEqual as same } from 'node:util';
import { z } from 'zod';
import {
  bulletinGameSchema,
  carromAnnouncementSchema,
  carromAnnouncementsSchema,
  type BulletinGame,
  type CarromAnnouncement,
} from '@coffeeeeffoc/service-kit';
import type { AdminSession } from './store.js';
import type { createControlActions } from './control-access.js';
import {
  ControlError,
  reasonSchema,
  versionSchema,
  type CarromBulletins,
  type ControlTransaction,
} from './control-model.js';

// Older games can reuse the same local id. Only this namespace represents a
// cross-game identity. The player-facing views keep their original JSON shape.
const groupId = z.string().regex(/^shared-[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/);
export const isLinkedId = (id: string) => groupId.safeParse(id).success;
const games = bulletinGameSchema.options;
const selection = z
  .array(bulletinGameSchema)
  .min(1)
  .max(games.length)
  .refine((ids) => new Set(ids).size === ids.length);
const update = z
  .object({
    reason: reasonSchema,
    versions: z.partialRecord(bulletinGameSchema, versionSchema),
  })
  .strict();
export const linkedDraft = update.extend({
  targets: selection,
  announcement: carromAnnouncementSchema.refine((a) => isLinkedId(a.id)),
});
export const linkedPublish = update.extend({ sharedId: groupId });
type Workspace = Record<BulletinGame, CarromBulletins>;
type Item = CarromAnnouncement;
type Linked = { announcement: Item; targets: BulletinGame[] };
async function read(tx: ControlTransaction) {
  const state = {} as Workspace;
  for (const game of games) state[game] = await tx.carromBulletins(game);
  return state;
}

function records(state: Workspace, field: 'draft' | 'published') {
  const rows = new Map<string, Linked>();
  for (const game of games) {
    for (const announcement of state[game][field]) {
      if (!isLinkedId(announcement.id)) continue;
      const row = rows.get(announcement.id);
      if (!row) rows.set(announcement.id, { announcement, targets: [game] });
      else {
        if (!same(row.announcement, announcement) || row.targets.includes(game))
          throw new ControlError('LINKED_NOTICE_DIVERGED');
        row.targets.push(game);
      }
    }
  }
  return [...rows.values()];
}
// Automatic changes to a local row belong to the shared draft until that draft
// is published or revised. Other pending local edits remain independently editable.
export function protectedRows(current: CarromBulletins) {
  const linked = current.draft.filter((a) => isLinkedId(a.id) && a.enabled);
  return current.published
    .filter(
      (old) =>
        !isLinkedId(old.id) &&
        old.enabled &&
        linked.some(
          (a) => (a.endsAt ?? Infinity) > old.startsAt && (old.endsAt ?? Infinity) > a.startsAt,
        ),
    )
    .map((a) => a.id);
}

function workspace(state: Workspace) {
  return {
    versions: Object.fromEntries(games.map((game) => [game, state[game].revision])),
    draft: records(state, 'draft'),
    published: records(state, 'published'),
    live: Object.fromEntries(
      games.map((game) => [
        game,
        state[game].published
          .filter((a) => a.enabled)
          .map(({ id, title, startsAt, endsAt }) => ({ id, title, startsAt, endsAt })),
      ]),
    ),
    protectedIds: Object.fromEntries(games.map((game) => [game, protectedRows(state[game])])),
    counts: Object.fromEntries(games.map((game) => [game, state[game].draft.length])),
  };
}

// The shared id identifies one notice. A game's runtime needs only its local
// projection. Derive overlaps from *published* rows, never from another draft.
function project(published: Item[], id: string, incoming?: Item) {
  const rows: Item[] = [];
  for (const old of published) {
    if (old.id === id) {
      if (incoming) rows.push(incoming);
      continue;
    }
    if (
      !incoming?.enabled ||
      !old.enabled ||
      (incoming.endsAt ?? Infinity) <= old.startsAt ||
      (old.endsAt ?? Infinity) <= incoming.startsAt
    ) {
      rows.push(old);
      continue;
    }
    if (isLinkedId(old.id)) throw new ControlError('LINKED_NOTICE_OVERLAP', 422);
    if (old.startsAt >= incoming.startsAt) rows.push({ ...old, enabled: false });
    else {
      const shortened = { ...old, endsAt: incoming.startsAt };
      if (old.compensation && old.compensation.claimUntil > incoming.startsAt)
        shortened.compensation = { ...old.compensation, claimUntil: incoming.startsAt };
      rows.push(shortened);
    }
  }
  if (incoming && !published.some((a) => a.id === id)) rows.push(incoming);
  return carromAnnouncementsSchema.parse(rows);
}

// Editing an unpublished notice twice must undo its earlier automatic trims.
// Refuse a conflict on those rows and preserve all other pending edits.
function mergeDraft(current: CarromBulletins, id: string, next: Item[]) {
  const before = project(
    current.published,
    id,
    current.draft.find((a) => a.id === id),
  );
  const rows: Item[] = [];
  for (const existing of current.published) {
    if (existing.id === id) continue;
    const prior = before.find((a) => a.id === existing.id);
    const desired = next.find((a) => a.id === existing.id)!;
    if (same(prior, existing) && same(desired, existing)) continue;
    if (
      !same(
        prior,
        current.draft.find((a) => a.id === existing.id),
      )
    )
      throw new ControlError('LINKED_DRAFT_CONFLICT');
    rows.push(desired);
  }
  const pending = current.draft
    .filter((a) => a.id !== id)
    .map((a) => rows.find((p) => p.id === a.id) ?? a);
  const incoming = next.find((a) => a.id === id);
  if (incoming) {
    const position = current.draft.findIndex((a) => a.id === id);
    pending.splice(position < 0 ? pending.length : position, 0, incoming);
  }
  const parsed = carromAnnouncementsSchema.safeParse(pending);
  if (!parsed.success) throw new ControlError('LINKED_DRAFT_CONFLICT');
  return parsed.data;
}

export function groupedBulletins(
  {
    withPermission,
    audit,
  }: Pick<ReturnType<typeof createControlActions>, 'withPermission' | 'audit'>,
  now: () => number,
  validateDeadlines: (items: Item[], published: Item[], time: number) => void,
) {
  return {
    linkedAnnouncements(session: AdminSession) {
      return withPermission(session, 'control.read', async (tx) => workspace(await read(tx)));
    },
    writeLinkedAnnouncement(
      session: AdminSession,
      input: z.infer<typeof linkedDraft> | z.infer<typeof linkedPublish>,
    ) {
      const publish = 'sharedId' in input;
      const id = publish ? input.sharedId : input.announcement.id;
      return withPermission(
        session,
        publish ? 'control.publish' : 'control.write',
        async (tx, actor) => {
          if (!actor.permissions.includes('control.read')) throw new ControlError('FORBIDDEN', 403);
          const state = await read(tx);
          const current = workspace(state);
          const draft = current.draft.find((d) => d.announcement.id === id);
          const live = current.published.find((d) => d.announcement.id === id);
          const desired = publish ? draft : input;
          if (!desired) throw new ControlError('NOT_FOUND', 404);
          const involved = games.filter(
            (g) =>
              desired.targets.includes(g) ||
              draft?.targets.includes(g) ||
              live?.targets.includes(g),
          );
          if (
            Object.keys(input.versions).length !== involved.length ||
            involved.some((g) => input.versions[g] !== state[g].revision)
          )
            throw new ControlError('VERSION_CONFLICT');
          if (publish && same(draft, live)) throw new ControlError('VERSION_CONFLICT');
          const at = now();
          const changes = involved.map((game) => {
            const current = state[game];
            const projection = project(
              current.published,
              id,
              desired.targets.includes(game) ? desired.announcement : undefined,
            );
            validateDeadlines(projection, current.published, at);
            const merged = mergeDraft(current, id, projection);
            if (publish && !same(merged, current.draft))
              throw new ControlError('LINKED_DRAFT_CONFLICT');
            // A and B can be published in reverse order. Keep the draft order
            // without copying any unrelated pending changes into live rows.
            const order = new Map(merged.map((row, i) => [row.id, i]));
            if (publish)
              projection.sort(
                (a, b) => (order.get(a.id) ?? Infinity) - (order.get(b.id) ?? Infinity),
              );
            return { game, revision: current.revision, items: publish ? projection : merged };
          });
          for (const { game, revision, items } of changes) {
            if (
              !(await tx.writeCarromBulletins(
                revision,
                publish ? undefined : items,
                game,
                publish ? items : undefined,
              ))
            )
              throw new ControlError('VERSION_CONFLICT');
          }
          await audit(
            tx,
            actor,
            publish ? 'carrom.announcements.publish' : 'carrom.announcements.draft',
            id,
            {
              reason: input.reason,
              targets: desired.targets,
              previousTargets: live?.targets ?? [],
              revisions: Object.fromEntries(
                changes.map(({ game, revision }) => [game, revision + 1]),
              ),
              grants:
                desired.announcement.enabled && desired.announcement.compensation
                  ? [{ id, ...desired.announcement.compensation }]
                  : [],
            },
          );
          return workspace(await read(tx));
        },
      );
    },
  };
}
