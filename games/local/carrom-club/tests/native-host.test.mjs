import assert from 'node:assert/strict';
import test from 'node:test';
import { nativeSdk, tableBounds } from '../src/native-host.mjs';
import { listenForInvitations } from '../src/friends.mjs';

test('Bilibili resolves the explicit SDK and removes only its own invitation listener', () => {
  const listeners = new Set(), opened = [];
  const bl = {
    onShow(callback) { listeners.add(callback); },
    offShow(callback) { listeners.delete(callback); },
    getLaunchOptionsSync: () => ({query: {pk:'abcdef123456'}}),
  };
  const wx = { onShow: () => assert.fail('inactive adapter') };
  const host = { bl, wx, __COMPETITION_CONFIG__: { platform: 'bilibili' } };
  assert.equal(nativeSdk(host), bl);
  assert.equal(nativeSdk({ wx, bl }), wx);
  assert.equal(nativeSdk({ ...host, bl: undefined }), undefined);
  const off = listenForInvitations(host, code => opened.push(code));
  assert.equal(listeners.size, 1);
  const [show] = listeners;
  show({query: {pk:'ABCDEF123456'}});
  show({});
  show({query: {pk:'fedcba654321'}});
  assert.deepEqual(opened, ['ABCDEF123456','FEDCBA654321']);
  off();
  assert.equal(listeners.size, 0);
});

test('Cocos table reserves physical insets and the capsule exactly once', () => {
  const sdk = {
    getSystemInfoSync: () => ({
      windowWidth: 400, windowHeight: 800,
      safeArea: {left:12, top:30, right:384, bottom:776},
    }),
    getMenuButtonBoundingClientRect: () => ({bottom:68}),
  };
  assert.deepEqual(tableBounds(sdk, 800, 1600), {w:744,h:1416,dx:-4,dy:-44});
  sdk.getMenuButtonBoundingClientRect = () => { throw Error('unsupported'); };
  assert.deepEqual(tableBounds(sdk, 800, 1600), {w:744,h:1492,dx:-4,dy:-6});
  for (const source of [undefined, {}, {getSystemInfoSync: () => ({windowWidth:0,windowHeight:0})}])
    assert.deepEqual(tableBounds(source, 400,800), {w:400,h:800,dx:0,dy:0});
});
