// Validate only the three Creator releases. --update rewrites their checksum
// lists after the editor has checked the media and recorded it in STATUS.md.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { clubGames, gameRoot, json } from '../stage.mjs';

const args = process.argv.slice(2),
  ids = args.filter((arg) => arg !== '--update');
for (const id of ids.length ? ids : clubGames) {
  const root = gameRoot(id),
    dir = path.join(root, 'publishing');
  const { version, title, orientation } = await json(path.join(root, 'creator/project.json'));
  const status = await readFile(path.join(dir, 'STATUS.md'), 'utf8');
  assert(status.includes(title) && status.includes(version));
  assert.equal((status.match(/\|\s*已提供\s*\|/g) || []).length, 8);
  const paths = [];
  for (const category of [
    'copy',
    'icon',
    'promo/images',
    'promo/videos',
    'gameplay/screenshots',
    'gameplay/videos',
  ]) {
    const names = await readdir(path.join(dir, category));
    if (category === 'gameplay/screenshots') assert(names.length >= 3 && names.length <= 10);
    else assert.equal(names.length, category === 'copy' ? 3 : category === 'promo/images' ? 2 : 1);
    paths.push(...names.map((name) => category + '/' + name));
  }
  const lines = [],
    seen = new Set();
  let aspect;
  for (const name of paths.sort()) {
    assert(status.includes('(' + name + ')'), name + ' not linked');
    const file = path.join(dir, name);
    const bytes = await readFile(file);
    const hash = createHash('sha256').update(bytes).digest('hex');
    assert(!seen.has(hash), name + ' duplicates another file');
    seen.add(hash);
    lines.push(hash + '  ' + name);
    if (name.startsWith('copy/')) {
      assert(name.endsWith('.md') && bytes.toString().trim().length >= 8);
      continue;
    }
    const probe = JSON.parse(
      execFileSync(
        'ffprobe',
        ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file],
        { encoding: 'utf8' },
      ),
    );
    const { codec_name: codec, width: w, height: h, pix_fmt } = probe.streams[0];
    const ratio = w / h,
      wide = orientation === 'landscape';
    if (name.startsWith('icon/')) {
      assert.equal(codec, 'png');
      assert.equal(w, h);
      assert(w >= 512 && pix_fmt === 'rgb24');
    } else if (name.endsWith('.jpg')) {
      assert.equal(codec, 'mjpeg');
      assert(bytes.length < 4e6);
      if (name.startsWith('promo/'))
        assert(
          name.endsWith('-1440x1440.jpg') ? w === h && w >= 1440 : w * 9 === h * 16 && w >= 1920,
        );
      else {
        assert(
          wide
            ? w >= 1280 && h >= 720 && ratio >= 8 / 5 && ratio <= 8 / 3
            : w >= 720 && h >= 1280 && ratio >= 3 / 8 && ratio <= 5 / 8,
        );
        assert(!aspect || ratio === aspect);
        aspect = ratio;
      }
    } else {
      assert(name.endsWith('.mp4') && codec === 'h264' && bytes.length < 5e9);
      assert.equal(probe.streams[1].codec_name, 'aac');
      const duration = Number(probe.format.duration);
      assert(duration >= 15);
      if (name.startsWith('promo/')) assert(w * 9 === h * 16 && w >= 1280);
      else
        assert(
          Math.min(w, h) >= 540 &&
            duration <= 1800 &&
            ratio >= 9 / 21 &&
            ratio <= 21 / 9 &&
            wide === w > h,
        );
    }
    execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-xerror', '-i', file, '-f', 'null', '-']);
  }
  const sumPath = path.join(dir, 'SHA256SUMS'),
    expected = lines.join('\n') + '\n';
  if (args.includes('--update')) await writeFile(sumPath, expected);
  assert.equal(
    (await readFile(sumPath, 'utf8')).replaceAll('\r\n', '\n'),
    expected,
    id + ' checksums changed',
  );
  console.log('CLUB_PUBLISHING_OK', id, version, paths.length);
}
