import assert from 'node:assert/strict';
import { games } from './catalog.mjs';

const begin = '# local-game-maintenance begin';
const end = '# local-game-maintenance end';
const service =
  '        resolver 127.0.0.11 valid=5s;\n        set $desk game-maintenance:43004;\n';
const publicRoutes = [
  '= /games-test/',
  '^~ /games-test/local/',
  ...games.filter((g) => g.service === 'invite').map((g) => '^~ ' + g.path),
];
// Subrequests get the original request line from nginx, never from a client header.
// The management listener and all user cookies are absent from public routes.
export function gateway(input, enabled = true) {
  const clean = input.replace(
    /^[ \t]*# local-game-maintenance begin[\s\S]*?# local-game-maintenance end\r?\n/gm,
    '',
  );
  assert(!clean.includes(begin) && !clean.includes(end), 'Incomplete local gateway block');
  if (!enabled) return clean;
  assert.equal(clean.split('server {').length, 2);
  for (const token of [
    'location ^~ /games-test/ {',
    'location = /kart {',
    'location ^~ /carrom-test/ {',
    'games/night-overwatch',
  ])
    assert(clean.includes(token), 'Missing preview route ' + token);
  const forward = publicRoutes
    .map(
      (route) =>
        '    location ' +
        route +
        ' {\n' +
        service +
        '        auth_request off;\n        limit_req zone=api burst=60 nodelay;\n' +
        '        client_max_body_size 2k;\n        proxy_pass_request_headers off;\n' +
        '        proxy_set_header Origin $http_origin;\n        proxy_set_header Content-Type $content_type;\n' +
        '        proxy_pass http://$desk;\n    }\n',
    )
    .join('');
  // Do not forward query strings or send assets, health checks and ongoing
  // gameplay through the database. Encoded paths get the full canonical check.
  const maps = [
    'map $request $sg_verb { default OTHER; ~^POST POST; ~^GET GET; ~^HEAD HEAD; }',
    'map $request_uri $sg_path { default ""; ~^([^?]+) $1; }',
    'map $sg_path $sg_gate {',
    '    default 0;',
    '    ~%|//|/\\. 1;',
    '    ~^/kart$ 1;',
    '    ~^/(?:games-test/play/[^/]+|carrom-test/play)(?:/index\\.html|/)?$ 1;',
    '    ~/(?:rooms|rooms/join|match|runs|runs/[^/]+/start)/?$ 1;',
    '}',
  ].join('\n');
  return clean.replace(
    'server {\n',
    begin +
      '\n' +
      maps +
      '\n' +
      end +
      '\nserver {\n' +
      begin +
      '\n' +
      '    auth_request /_sg_admit;\n    error_page 403 = @sg_closed;\n' +
      '    location = /_sg_admit {\n        internal;\n        auth_request off;\n' +
      service +
      '        if ($sg_gate = 0) { return 204; }\n' +
      '        proxy_pass_request_body off;\n        proxy_pass_request_headers off;\n' +
      '        proxy_set_header Content-Length "";\n        proxy_set_header X-Game-Path $sg_path;\n' +
      '        proxy_set_header X-Game-Method $sg_verb;\n        proxy_pass http://$desk/check;\n    }\n' +
      '    location @sg_closed {\n        auth_request off;\n        default_type text/html;\n' +
      '        add_header Cache-Control no-store always;\n        add_header Retry-After 60 always;\n' +
      "        return 503 '<!doctype html><meta charset=utf-8><meta name=viewport content=width=device-width><h2>游戏维护中</h2><a href=/games-test/>查看维护公告与其他游戏</a>';\n    }\n" +
      forward +
      end +
      '\n',
  );
}
