import assert from 'node:assert/strict';
import test from 'node:test';
import { resources } from '../native/resources.mjs';

const key = './art/relics.webp';
const paints = { './art/cover.webp': 'art/cover.jpg', [key]: 'atelier/art/relics.png' };
function fixture(t, platform = 'wechat') {
  const activity = { loads: [], reads: [], images: [], errors: [] };
  t.mock.method(console, 'warn', (...args) => activity.errors.push(args.join(' ')));
  const sdk = {
    loadSubpackage({ name, success }) {
      activity.loads.push(name);
      queueMicrotask(success);
    },
    createImage() {
      return {
        set src(value) {
          activity.images.push(value);
          if (value.startsWith('data:image/')) this.onload();
          else this.onerror({ errMsg: 'path unavailable' });
        },
      };
    },
    getFileSystemManager() {
      return {
        readFile({ filePath, encoding, success }) {
          assert.equal(encoding, 'base64');
          activity.reads.push(filePath);
          success({ data: 'AQID' });
        },
      };
    },
  };
  const loader = resources(sdk, { platform, packages: ['atelier'], assets: paints });
  return { sdk, loader, activity };
}

test('WeChat resolves the real package filename and reuses an in-flight subpackage', async (t) => {
  const { sdk, loader, activity } = fixture(t);
  sdk.createImage = () => ({
    set src(value) {
      activity.images.push(value);
      this.onload();
    },
  });
  await Promise.all([loader.image(key), loader.image(key), loader.image('./art/cover.webp')]);
  assert.deepEqual(activity.loads, ['atelier']);
  assert.deepEqual(activity.images.sort(), [
    'art/cover.jpg',
    'atelier/art/relics.png',
    'atelier/art/relics.png',
  ]);
  assert.deepEqual(activity.reads, []);
  assert.deepEqual(activity.errors, []);
});

test('A failed WeChat path retries local JPEG or PNG bytes once without a download', async (t) => {
  const { loader, activity } = fixture(t);
  await loader.image('./art/cover.webp');
  await loader.image(key);
  assert.deepEqual(activity.images, [
    'art/cover.jpg',
    'data:image/jpeg;base64,AQID',
    'atelier/art/relics.png',
    'data:image/png;base64,AQID',
  ]);
  assert.deepEqual(activity.reads, ['art/cover.jpg', 'atelier/art/relics.png']);
  assert.equal(activity.errors.length, 2);
  assert.match(activity.errors[0], /主包 art\/cover\.jpg path unavailable/);
});

test('Missing files, package failure and decode failure are distinguishable and recoverable', async (t) => {
  const { sdk, loader, activity } = fixture(t);
  const first = sdk.loadSubpackage;
  sdk.loadSubpackage = ({ fail }) => fail({ errMsg: 'load failed' });
  await assert.rejects(loader.image(key), /分包加载失败.*atelier.*load failed/);
  assert.equal(activity.images.length, 0);
  sdk.loadSubpackage = first;
  const files = sdk.getFileSystemManager;
  sdk.getFileSystemManager = () => ({
    readFile({ fail }) {
      fail({ errMsg: 'file missing' });
    },
  });
  await assert.rejects(loader.image(key), /读取画卷失败.*atelier\/art\/relics\.png.*file missing/);
  sdk.getFileSystemManager = files;
  sdk.createImage = () => ({
    set src(value) {
      this.onerror({ detail: { errMsg: 'invalid ' + value } });
    },
  });
  await assert.rejects(
    loader.image(key),
    (e) => /解码画卷失败.*relics\.png.*invalid/.test(e.message) && !e.message.includes('AQID'),
  );
  assert.deepEqual(activity.loads, ['atelier']);
  assert.deepEqual(activity.reads, ['atelier/art/relics.png']);
});

test('Other hosts do not invoke WeChat file recovery', async (t) => {
  const { loader, activity } = fixture(t, 'bilibili');
  await assert.rejects(loader.image(key), /画卷未能打开.*path unavailable/);
  assert.deepEqual(activity.reads, []);
});
