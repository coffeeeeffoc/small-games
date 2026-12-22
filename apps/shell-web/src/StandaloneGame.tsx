import { useEffect, useRef, useState } from 'react';
import '../dev-mode.js';

import { GameShare } from './GameShare.js';
import { standaloneGameEntry } from './standalone-entry.js';

export function StandaloneGame({
  id,
  title,
  search = '',
  onExit,
}: {
  id: string;
  title: string;
  search?: string;
  onExit: () => void;
}) {
  const frame = useRef<HTMLIFrameElement>(null);
  const activeFlight = useRef<Document | null>(null);
  const entry = standaloneGameEntry(id, search);
  const [display, setDisplay] = useState({ entry, playing: false });
  const playing = display.entry === entry && display.playing;
  // Enable the Cocos layout only for the same-origin Creator entry. Legacy
  // standalone games keep their existing navigation and share buttons.
  const [creatorEntry, setCreatorEntry] = useState('');
  const creator = creatorEntry === entry;
  const immersive =
    creator ||
    id === 'waterline-station' ||
    id === 'bullet-garden' ||
    id === 'homebound-station' ||
    id === 'tianxia-chalu' ||
    id === 'my-orchard' ||
    id === 'skybound-odyssey' ||
    id === 'ashfall-front' ||
    id === 'vibeJam-myself-nullrange' ||
    id === 'carrom-club' ||
    id === 'courtyard-chess' ||
    id === 'place-and-clear' ||
    id === 'cage-rescue' ||
    id === 'chase-thief' ||
    id === 'merge-front' ||
    id === 'tower-brake' ||
    id === 'tetracube' ||
    id === 'castle-cannon' ||
    id === 'ink-is-everything' ||
    id === 'ball-roguelite' ||
    id === 'porcelain-puzzle' ||
    id === 'flick-arena' ||
    id === 'xiangqi-five' ||
    id === 'letters-words2' ||
    id === 'vibeJam-myself-history-guess' ||
    id === 'wulong-city';
  useEffect(() => {
    window.SmallGamesDev.setPanelHidden(true);
    return () => window.SmallGamesDev.setPanelHidden(false);
  }, []);
  useEffect(() => {
    if (!immersive) return;
    const origin = new URL(entry, window.location.href).origin;
    function displayState(event: MessageEvent<unknown>) {
      if (event.source !== frame.current?.contentWindow || event.origin !== origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object' || Array.isArray(data)) return;
      const message = data as Record<string, unknown>;
      if (
        Object.keys(message).length !== 3 ||
        message.type !== 'small-games:display-state' ||
        message.gameId !== id ||
        (message.screen !== 'home' && message.screen !== 'playing')
      )
        return;
      // Skybound can start while its cover artwork is still loading. An iframe
      // window survives reloads, but only the reporting document owns this HUD.
      activeFlight.current =
        id === 'skybound-odyssey' && message.screen === 'playing'
          ? (frame.current?.contentDocument ?? null)
          : null;
      setDisplay({ entry, playing: message.screen === 'playing' });
    }
    window.addEventListener('message', displayState);
    return () => window.removeEventListener('message', displayState);
  }, [entry, immersive, id]);
  return (
    <main
      className="game-page standalone-page"
      data-game-display-host
      data-game-id={id}
      data-creator-club={creator ? 'true' : undefined}
      data-immersive={immersive ? 'true' : undefined}
      data-screen={immersive ? (playing ? 'playing' : 'home') : undefined}
    >
      <nav aria-label="游戏导航" hidden={immersive && playing}>
        <button onClick={onExit} aria-label="返回目录">
          返回目录
        </button>
        {!immersive && <strong>{title}</strong>}
        {(!immersive || creator || id === 'xiangqi-five') && (
          <GameShare
            gameId={id}
            title={title}
            entryUrl={new URL(entry, window.location.href).href}
            currentUrl={() => {
              try {
                return frame.current?.contentWindow?.location.href;
              } catch {
                return undefined;
              }
            }}
          />
        )}
        {!immersive && (
          <>
            <a href={entry} target="_blank" rel="noreferrer">
              独立打开
            </a>
          </>
        )}
      </nav>
      <iframe
        ref={frame}
        onLoad={() => {
          if (
            ['cops-robbers', 'cops-robbers-realtime', 'xiangqi-five', 'courtyard-chess'].includes(
              id,
            )
          ) {
            const meta = frame.current?.contentDocument?.querySelector<HTMLMetaElement>(
              'meta[name="creator-club"]',
            );
            setCreatorEntry(meta?.content === id ? entry : '');
          }
          const flight = activeFlight.current;
          activeFlight.current = null;
          if (immersive && (!flight || frame.current?.contentDocument !== flight))
            setDisplay({ entry, playing: false });
        }}
        title={title}
        src={entry}
        allow={id === 'echo-lab' ? 'autoplay; microphone' : 'autoplay'}
      />
    </main>
  );
}
