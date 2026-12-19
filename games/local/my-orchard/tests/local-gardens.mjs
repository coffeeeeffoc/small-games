// Opt-in sample gardens. Never imported by a client, build, migration or service.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { trialGarden, valid } from '../creator/Orchard.ts';
import { columns, origin, mature } from '../creator/Crops.ts';
import { postcard, readCard } from '../creator/Invite.ts';

const gardens = [
  [
    '向日葵花田',
    [0, 4, 5],
    [0, 2, 3, 4],
    [1, 6, 2, 1, 57, 3, 97, 61, 2, 1, 5, 74, 57, 97, 3, 1, 105, 113, 125, 140],
  ],
  [
    '雪杉小屋',
    [2, 5, 7],
    [4, 6, 0, 5],
    [81, 86, 82, 98, 75, 85, 84, 87, 82, 98, 77, 81, 84, 87, 75, 98, 102, 118, 134, 141],
  ],
  [
    '彩虹莓园',
    [1, 3, 4, 6],
    [1, 4, 5, 7],
    [33, 26, 3, 41, 25, 76, 5, 3, 93, 96, 47, 74, 76, 3, 97, 33, 103, 115, 133, 139],
  ],
  [
    '竹影花径',
    [0, 1, 2, 3, 4, 5, 6, 7],
    [7, 3, 6, 1, 2],
    [65, 42, 52, 99, 45, 68, 17, 42, 66, 100, 79, 47, 99, 41, 45, 65, 108, 122, 138, 140],
  ],
];

export const examples = gardens.map(([theme, pets, kinds, layout], n) => {
  const s = trialGarden(Date.UTC(2026, 10, 20, 3));
  s.pets = pets.reduce((mask, i) => mask | (1 << i), 0);
  s.cat = pets.find((i) => i < 4);
  s.dog = pets.find((i) => i >= 4);
  s.outfit = n;
  s.collection = { layout, owned: Array.from(new Set(layout)) };
  // Open the entrance and leave a few lanes for the dogs to run along.
  s.plots = s.plots.map((_, i) => {
    const x = (i % columns) - (origin % columns),
      z = Math.floor(i / columns) - Math.floor(origin / columns);
    if ((x === 0 && z > 0) || (Math.abs(x) > 1 && (i + n * 3) % 7 === 0)) return null;
    const t = mature(
      i === origin ? kinds[0] : kinds[(i + Math.floor(i / columns) * 2) % kinds.length],
      s.now,
      i,
    );
    if (i !== origin && (i + n) % 4 === 0) {
      t.start = t.wateredAt = t.plantedAt = s.now - 360000;
      t.ripeAt = t.start + 600000;
    }
    return t;
  });
  assert(valid(s));
  const card = postcard(s);
  const copy = readCard(card, s.now);
  assert.equal(copy.pets, s.pets);
  assert.deepEqual(copy.collection.layout, layout);
  return { theme, card, pets };
});

function localTest() {
  // Pin BOTH the local engine and the Compose project. No URL or DB flags are accepted.
  const docker = (args, input) =>
    execFileSync('docker', ['--context', 'desktop-linux', ...args], {
      input,
      encoding: 'utf8',
      windowsHide: true,
    }).trim();
  assert.equal(
    docker(['context', 'inspect', 'desktop-linux', '--format', '{{.Endpoints.docker.Host}}']),
    'npipe:////./pipe/dockerDesktopLinuxEngine',
  );
  const run = (service, args, input) => {
    const id = docker(['inspect', 'carrom-local-test-' + service + '-1', '--format', '{{.Id}}']);
    assert.match(id, /^[0-9a-f]{64}$/);
    assert.equal(
      docker([
        'inspect',
        id,
        '--format',
        '{{index .Config.Labels "com.docker.compose.project"}} {{index .Config.Labels "com.docker.compose.service"}} {{.State.Health.Status}}',
      ]),
      'carrom-local-test ' + service + ' healthy',
    );
    return docker(['exec', '-i', id, ...args], input);
  };
  for (const { card } of examples) assert.match(card, /^v2[A-Za-z0-9_-]+$/);
  const existing = run(
    'postgres',
    ['sh', '-c', 'psql -X -At -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"'],
    "select data->>'card',data->>'owner' from runtime.competition_matches where board='orchard:card' and data->>'card' in (" +
      examples.map((g) => "'" + g.card + "'").join(',') +
      ');',
  );
  const known = new Map(existing.split('\n').map((line) => line.trim().split('|')));
  const ids = examples.map((g) => known.get(g.card));
  if (ids.some((id) => !id)) {
    // Keep transient credentials inside the test container and use the regular routes.
    const result = run(
      'runtime',
      ['node', '--input-type=module'],
      'const ids=' +
        JSON.stringify(ids) +
        ', cards=' +
        JSON.stringify(examples.map((g) => g.card)) +
        ';\n' +
        `
    const post=async (path,body,token)=>{
      const r=await fetch('http://127.0.0.1:43002/api/competition/v1/'+path,{
        method:'POST',redirect:'error',headers:{'content-type':'application/json',...(token?{authorization:'Bearer '+token}:{})},
        body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
      if(!r.ok)throw Error(path+' '+r.status);
      return r.json();
    };
    const tokens=[];
    for(let i=0;i<cards.length;i++)if(!ids[i]){
      const guest=await post('sessions/guest',{game:'my-orchard'});
      const {me}=await post('games/my-orchard',{action:'list',sort:'likes',page:0},guest.token);
      await post('games/my-orchard',{action:'publish',card:cards[i]},guest.token);
      ids[i]=me;
      tokens[i]=guest.token;
    }
    for(const [guest,host,like] of [[1,0,true],[2,0,true],[3,0,true],[0,1,true],[2,1,true],[0,2,true],[3,2,false],[2,3,false]]){
      if(!tokens[guest])continue;
      const result=await post('games/my-orchard',{action:'visit',owner:ids[host]},tokens[guest]);
      if(result.card!==cards[host])throw Error('wrong garden');
      if(like)await post('games/my-orchard',{action:'like',owner:ids[host]},tokens[guest]);
    }
    console.log(JSON.stringify(ids));`,
    );
    ids.splice(0, ids.length, ...JSON.parse(result));
  }
  for (const [i, id] of ids.entries())
    console.log(examples[i].theme, '园丁', id.slice(0, 6).toUpperCase());
}
if (process.argv[2] === '--seed') localTest();
