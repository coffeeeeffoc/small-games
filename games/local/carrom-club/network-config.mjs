import { readFile } from 'node:fs/promises';

export const carromLocalApi = 'https://nas.hc2a5c9f0.nyat.app:29549/carrom-test/api/competition/v1';

export function localClientEnv(env = process.env) {
  const enabled = env.COMPETITION_SERVICE_ENABLED !== '0' && env.CARROM_OFFLINE !== '1';
  return {
    ...env,
    WECHAT_APP_ID: env.WECHAT_APP_ID || env.CARROM_WECHAT_APP_ID || env.CARROM_WECHAT_TEST_APP_ID || '',
    COMPETITION_SERVICE_ENABLED: enabled ? '1' : '0',
    COMPETITION_PUBLIC_API_URL: enabled ? env.COMPETITION_PUBLIC_API_URL || env.CARROM_API_URL || carromLocalApi : '',
  };
}

export async function multiplayerClientSource(env = process.env) {
  const release = env.COMPETITION_RELEASE_CONFIG
    ? JSON.parse(await readFile(env.COMPETITION_RELEASE_CONFIG, 'utf8'))
    : {};
  const apiUrl = release['carrom-club']?.h5?.apiUrl || env.COMPETITION_PUBLIC_API_URL || '';
  if (apiUrl) {
    let url;
    try {
      url = new URL(apiUrl);
    } catch {
      throw new Error('Competition API URL must be HTTP(S)');
    }
    if (
      !['http:', 'https:'].includes(url.protocol) ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    )
      throw new Error(
        'Competition API URL must be HTTP(S), without credentials or query parameters',
      );
  }
  const shared = await readFile(
    new URL('../../../platforms/competition/client.js', import.meta.url),
    'utf8',
  );
  return `globalThis.__CARROM_COMPETITION_CONFIG__=${JSON.stringify({ apiUrl })};\n${shared}`;
}

export async function carromH5Client(env) {
  const enabled = env.COMPETITION_SERVICE_ENABLED !== '0';
  const shared = await multiplayerClientSource(enabled ? env : {});
  return shared + '\n' +
    'globalThis.__COMPETITION_CONFIG__=Object.freeze({game:"carrom-club",platform:"h5",enabled:' +
    enabled + ',apiUrl:globalThis.__CARROM_COMPETITION_CONFIG__.apiUrl,...globalThis.__COMPETITION_CONFIG__});\n';
}
