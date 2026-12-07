import '../build.mjs';
process.argv.push('--dist');
await import('../server.mjs');
