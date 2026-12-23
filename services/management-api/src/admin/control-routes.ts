import type { FastifyInstance, FastifyRequest } from 'fastify';
import { z } from 'zod';
import {
  gameBuildId,
  bulletinGameSchema,
  carromAnnouncementsSchema,
  nightChannelSchema,
} from '@coffeeeeffoc/service-kit';
import type { AdminSession } from './store.js';
import type { ControlService } from './control-service.js';
import { linkedDraft, linkedPublish } from './grouped-bulletins.js';
import {
  emailSchema,
  permissionSchema,
  reasonSchema,
  roleIdSchema,
  snapshotSchema,
  versionSchema,
} from './control-model.js';

const uuid = (params: unknown) => z.object({ id: z.uuid() }).parse(params).id;
const roleId = (params: unknown) => z.object({ id: roleIdSchema }).parse(params).id;
const reason = z.object({ reason: reasonSchema }).strict();
/** Registered inside the existing authenticated admin scope: host, Origin and CSRF apply first. */
export async function registerControlRoutes(
  app: FastifyInstance,
  control: ControlService,
  session: (request: FastifyRequest) => AdminSession,
) {
  await app.register(
    async (routes) => {
      routes.get('/catalog', (request) => control.catalog(session(request)));
      routes.get('/state', (request) => control.state(session(request)));
      routes.get('/revisions', (request) => control.revisions(session(request)));
      routes.get('/members', (request) => control.members(session(request)));
      routes.get('/roles', (request) => control.roles(session(request)));
      routes.get('/audit', (request) => control.audits(session(request)));
      routes.get('/deployments', (request) => control.deployments(session(request)));
      // Keep the original Carrom path for old operator clients. A newer
      // editor must get a 404 from an older API, never its Carrom draft.
      for (const endpoint of ['/carrom-announcements', '/game-announcements/:game']) {
        const scope = (request: FastifyRequest) => {
          z.object({}).strict().parse(request.query);
          return endpoint === '/carrom-announcements'
            ? ('carrom-club' as const)
            : z
                .object({ game: bulletinGameSchema.exclude(['carrom-club']) })
                .strict()
                .parse(request.params).game;
        };
        // The explicit grouped view reuses an authenticated, allow-listed route.
        // Reject every other query, including game overrides on the legacy route.
        const linked = (request: FastifyRequest) =>
          endpoint === '/carrom-announcements' &&
          z
            .object({ view: z.literal('linked') })
            .strict()
            .safeParse(request.query).success;
        routes.get(endpoint, (request) =>
          linked(request)
            ? control.linkedAnnouncements(session(request))
            : control.carromBulletins(session(request), scope(request)),
        );
        const bulletinRevision = z
          .object({ expectedVersion: versionSchema, reason: reasonSchema })
          .strict();
        routes.post(endpoint + '/draft', { bodyLimit: 262144 }, (request) => {
          if (linked(request))
            return control.writeLinkedAnnouncement(
              session(request),
              linkedDraft.parse(request.body),
            );
          const { expectedVersion, reason, announcements } = bulletinRevision
            .extend({
              announcements: carromAnnouncementsSchema,
            })
            .strict()
            .parse(request.body);
          return control.writeCarromBulletins(
            session(request),
            expectedVersion,
            reason,
            announcements,
            scope(request),
          );
        });
        routes.post(endpoint + '/publish', (request) => {
          if (linked(request))
            return control.writeLinkedAnnouncement(
              session(request),
              linkedPublish.parse(request.body),
            );
          const { expectedVersion, reason } = bulletinRevision.parse(request.body);
          return control.writeCarromBulletins(
            session(request),
            expectedVersion,
            reason,
            undefined,
            scope(request),
          );
        });
      }
      routes.get('/night-runtime', (request) => control.nightRuntime(session(request)));
      routes.post('/night-players/query', { bodyLimit: 2048 }, (request) =>
        control.nightPlayers(session(request), request.body),
      );
      routes.post('/night-players/detail', { bodyLimit: 2048 }, (request) =>
        control.nightPlayer(session(request), request.body),
      );
      routes.post('/revisions', { bodyLimit: 262_144 }, (request) =>
        control.draft(
          session(request),
          z
            .object({
              expectedVersion: versionSchema,
              snapshot: snapshotSchema,
              reason: reasonSchema,
              scope: z.enum(['public', 'games']).optional(),
            })
            .strict()
            .parse(request.body),
        ),
      );
      routes.post('/revisions/:id/publish', (request) =>
        control.publish(
          session(request),
          uuid(request.params),
          z.object({ expectedVersion: versionSchema }).strict().parse(request.body).expectedVersion,
        ),
      );
      routes.post('/rollback', (request) =>
        control.rollback(
          session(request),
          z
            .object({ revisionId: z.uuid(), expectedVersion: versionSchema, reason: reasonSchema })
            .strict()
            .parse(request.body),
        ),
      );
      routes.post('/night-release/rollback', { bodyLimit: 2048 }, (request) =>
        control.rollbackNightRelease(
          session(request),
          z
            .object({
              channel: nightChannelSchema,
              buildId: gameBuildId,
              expectedVersion: versionSchema,
              reason: reasonSchema,
            })
            .strict()
            .parse(request.body),
        ),
      );
      const member = z
        .object({
          email: emailSchema,
          active: z.boolean().optional(),
          roleIds: z.array(roleIdSchema).max(32),
          reason: reasonSchema,
        })
        .strict();
      routes.post('/members', (request) =>
        control.saveMember(session(request), undefined, member.parse(request.body)),
      );
      routes.post('/members/:id', (request) =>
        control.saveMember(
          session(request),
          uuid(request.params),
          member.partial({ email: true, roleIds: true }).parse(request.body),
        ),
      );
      routes.post('/members/:id/delete', (request) =>
        control.deleteMember(
          session(request),
          uuid(request.params),
          reason.parse(request.body).reason,
        ),
      );
      routes.post('/roles/:id', (request) =>
        control.saveRole(
          session(request),
          roleId(request.params),
          z
            .object({
              name: z.string().trim().min(1).max(80),
              permissions: z.array(permissionSchema).max(32),
              reason: reasonSchema,
            })
            .strict()
            .parse(request.body),
        ),
      );
      routes.post('/roles/:id/delete', (request) =>
        control.deleteRole(
          session(request),
          roleId(request.params),
          reason.parse(request.body).reason,
        ),
      );
    },
    { prefix: '/control' },
  );
}
