import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

export const clubGames = [
  'cops-robbers',
  'cops-robbers-realtime',
  'xiangqi-five',
  'tetracube',
  'skybound-odyssey',
  'chase-thief',
  'travel-bund',
  'courtyard-chess',
  'letters-words2',
  'ashfall-front',
  'vibeJam-myself-nullrange',
  'cage-rescue',
];
export const previewGames = [...clubGames, 'tower-brake', 'night-overwatch', 'carding-car'];

export const testApiRoutes = [
  ...clubGames.flatMap((id) => [`/games/${id}/club`, `/boards/${id}`]),
  '/games/tower-brake/rooms',
  '/games/cage-rescue',
  '/games/cage-rescue/leaderboards/campaign',
  '/games/chase-thief',
  '/games/chase-thief/leaderboards/versus',
  '/games/courtyard-chess',
  '/games/courtyard-chess/club/rankings',
  '/games/courtyard-chess/rooms',
  '/games/letters-words2',
  '/games/letters-words2/club/rankings',
  '/games/letters-words2/rooms',
  '/games/carding-car',
  '/games/wulong-city',
  '/boards/carding-car',
];

// Resolve the local preview at request time. Rebuilding either stack must not
// change which Runtime handles a request or break a standalone Night gateway.
export function attachPreviews(input, kart = false) {
  const anchor = '    location / { return 404; }';
  let result = input;
  const paths = ['^~ /carrom-test/', '^~ /games-test/'];
  if (kart) paths.push('= /kart');
  for (const location of paths) {
    const route =
      '    location ' +
      location +
      ' {\n        resolver 127.0.0.11 valid=10s;\n        set $carrom_preview carrom-preview:80;\n' +
      (location === '= /kart'
        ? '        proxy_http_version 1.1;\n        proxy_set_header Upgrade $http_upgrade;\n        proxy_set_header Connection "upgrade";\n        proxy_read_timeout 75s;\n'
        : '') +
      '        proxy_pass http://$carrom_preview;\n    }\n';
    if (result.includes(route)) continue;
    assert(
      result.split(anchor).length === 2 && !result.includes('location ' + location + ' {'),
      '请核对本地网关已有路由',
    );
    result = result.replace(anchor, route + anchor);
  }
  return result;
}

// Reuse the private, local OAuth application. Neither secrets nor a Management
// route should be written to the public build, gateway or deployment bundle.
export async function clubAdmin(root, config) {
  const service = config.services.management;
  assert(service, '当前预览缺少 Management，请用 --admin --rebuild 重新构建');
  service.ports = ['127.0.0.1:43011:43001'];
  const env = service.environment;
  for (const key of Object.keys(env))
    if (key.startsWith('S3_') || key === 'STUDIO_ORIGIN') delete env[key];
  Object.assign(env, {
    MANAGEMENT_CAPABILITIES: 'admin',
    ADMIN_RUNTIME_ORIGIN: 'http://runtime:43002',
    ADMIN_CONTROL_ENABLED: 'true',
    ADMIN_ORIGIN: 'http://127.0.0.1:5182',
  });
  const privateEnv = {};
  let auth;
  try {
    auth = JSON.parse(await readFile(path.join(root, '.env.night-selftest-admin.local'), 'utf8'));
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  if (auth) {
    assert(
      typeof auth.clientId === 'string' &&
        auth.clientId &&
        typeof auth.clientSecret === 'string' &&
        auth.clientSecret,
      '请检查本地后管 OAuth 配置',
    );
    Object.assign(privateEnv, {
      ADMIN_GITHUB_CLIENT_ID: auth.clientId,
      ADMIN_GITHUB_CLIENT_SECRET: auth.clientSecret,
      ADMIN_ALLOWED_EMAILS: auth.allowedEmails ?? '',
    });
    for (const key of Object.keys(privateEnv)) env[key] = '${' + key + '}';
  } else console.warn('本地未配置后管 OAuth，登录将不可用。');
  return privateEnv;
}
export async function migrateClubAdmin(root, query, run) {
  const base = path.join(root, 'infra/admin-console/migrations');
  const current =
    query("select to_regclass('game_control.schema_version') is not null") === 't'
      ? Number(query('select max(version) from game_control.schema_version'))
      : 0;
  for (const name of (await readdir(base)).filter((name) => /^\d{3}-.+\.sql$/.test(name)).sort()) {
    const n = Number.parseInt(name, 10);
    if (n === 1 || n > current) run(await readFile(path.join(base, name)));
  }
}
