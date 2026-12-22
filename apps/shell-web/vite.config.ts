import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  // Opt in to the locally built Cocos clients. Only static game assets use
  // the preview container. API calls keep the HTTPS origin baked into the game.
  server:
    mode === 'creator-club'
      ? {
          host: '127.0.0.1',
          port: 49373,
          strictPort: true,
          proxy: {
            '^/games/(?:cops-robbers(?:-realtime)?|xiangqi-five|courtyard-chess|tetracube|skybound-odyssey)/':
              {
                target: 'http://127.0.0.1:43003',
                rewrite: (pathname) => pathname.replace('/games/', '/games-test/play/'),
              },
          },
        }
      : undefined,
  base: mode === 'pages' ? './' : '/',
  build: { manifest: true },
}));
