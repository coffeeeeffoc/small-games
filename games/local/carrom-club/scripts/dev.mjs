import { localDebugOptions } from './local-debug.mjs';
import { buildPlatform } from './build-platform.mjs';

await buildPlatform('web-mobile', await localDebugOptions());
process.argv.push('--dist');
await import('../server.mjs');
