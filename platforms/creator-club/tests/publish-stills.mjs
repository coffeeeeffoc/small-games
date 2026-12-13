import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { clubGames, gameRoot, repo } from '../stage.mjs';

const scenes = [
  [
    ['patrol-2', 'patrol'],
    ['selected', 'trial'],
    ['bot', 'pursuit'],
    ['local', 'duel'],
    ['patrol-5', 'intercept'],
  ],
  [
    ['street-7', 'pursuit'],
    ['street-turn', 'bridge'],
    ['bot', 'streets'],
    ['street-15', 'intercept'],
    ['local', 'duel'],
  ],
  [
    ['primary', 'puzzle'],
    ['chess-9', 'chess'],
    ['local', 'gomoku'],
    ['selected', 'bridge'],
    ['chess-11', 'endgame'],
  ],
];
const args = process.argv.slice(2);
for (const id of args.length ? args : clubGames) {
  const i = clubGames.indexOf(id);
  const dir = path.join(gameRoot(id), 'publishing/gameplay/screenshots');
  await mkdir(dir, { recursive: true });
  const dim = i === 1 ? '1688x780' : '780x1688';
  for (const [n, [key, slug]] of scenes[i].entries()) {
    const folder = /^(chess|street|patrol)-\d+$/.test(key) ? 'footage' : 'atlas';
    const source = path.join(repo, 'outputs/creator-club', id, folder, key + '.png');
    const name = '0' + (n + 1) + '-' + slug + '-' + dim + '.jpg';
    const dest = path.join(dir, name);
    // JPEG export only. No crops, text, compositing or device borders.
    execFileSync('ffmpeg', [
      '-y',
      '-hide_banner',
      '-loglevel',
      'error',
      '-i',
      source,
      '-frames:v',
      '1',
      '-q:v',
      '2',
      '-pix_fmt',
      'yuvj444p',
      dest,
    ]);
    const ratio = execFileSync(
      'ffprobe',
      ['-v', 'error', '-of', 'csv=p=0:s=x', '-show_entries', 'stream=width,height', dest],
      { encoding: 'utf8' },
    ).trim();
    assert.equal(ratio, dim);
    assert((await stat(dest)).size < 4000000);
    console.log(id, name);
  }
}
