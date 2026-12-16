import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

export const previewGames = [
  'cops-robbers',
  'cops-robbers-realtime',
  'xiangqi-five',
  'tetracube',
  'skybound-odyssey',
];

// Resolve the local preview at request time. Rebuilding either stack must not
// change which Runtime handles a request or break a standalone Night gateway.
export function attachPreviews(input) {
  const anchor = '    location / { return 404; }';
  let result = input;
  for (const prefix of ['carrom-test', 'games-test']) {
    const route =
      '    location ^~ /' +
      prefix +
      '/ {\n        resolver 127.0.0.11 valid=10s;\n        set $carrom_preview carrom-preview:80;\n        proxy_pass http://$carrom_preview;\n    }\n';
    if (result.includes(route)) continue;
    assert(
      result.split(anchor).length === 2 && !result.includes('location ^~ /' + prefix + '/'),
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
