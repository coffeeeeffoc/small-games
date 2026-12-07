import { buildPlatform } from './scripts/build-platform.mjs';

const target = process.argv[2] === 'wechatgame' ? 'wechatgame' : 'web-mobile';
await buildPlatform(target, { production: process.argv.includes('--release') });
