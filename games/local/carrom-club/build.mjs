import { localDebugOptions } from './scripts/local-debug.mjs';
import { buildPlatform } from './scripts/build-platform.mjs';

const target = process.argv[2] === 'wechatgame' ? 'wechatgame' : 'web-mobile';
const production = process.argv.includes('--release');
const local = !production && (target === 'wechatgame' || process.argv.includes('--local'));
await buildPlatform(target, {
  production,
  ...(local ? await localDebugOptions() : {}),
});
