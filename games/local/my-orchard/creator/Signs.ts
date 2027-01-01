// Keep the order stable. Run pnpm exec tsx tools/render-kits.mjs after editing.
export const marks = [
  'back',
  'next',
  'up',
  'down',
  'close',
  'check',
  'play',
  'redo',
  'undo',
  'rotate',
  'orbit',
  'above',
  'perspective',
  'layers',
  'roof',
  'peel',
  'select',
  'shift',
  'paint',
  'plan',
  'work',
  'manual',
  'store',
  'eye',
  'steps',
  'album',
  'bag',
  'wood',
  'pole',
  'straw',
  'cement',
  'gravel',
  'brick',
  'twine',
  'nails',
  'cloth',
  'clay',
  'stack',
  'plaster',
  'tile',
  'cart',
  'bill',
  'pack',
  'draw',
  'bin',
  'copy',
  'send',
  'heart',
  'globe',
  'pin',
  'sunny',
  'cloud',
  'rain',
  'storm',
  'snow',
  'mist',
  'wind',
  'sunbeam',
  'lock',
  'time',
  'calendar',
  'gift',
  'video',
  'notes',
  'sound',
  'silent',
  'motion',
  'vibrate',
  'switch',
  'off',
  'sliders',
  'info',
  'sprout',
  'seeds',
  'orchard',
  'cat',
  'dog',
  'coat',
  'flower',
  'bug',
  'fish',
  'horse',
  'boat',
  'bed',
  'sit',
  'stand',
  'view',
  'music',
  'skip',
  'light',
  'flame',
  'fruit',
  'coins',
  'trowel',
  'fence',
  'chair',
  'save',
  'wet',
  'expand',
  'catsit',
  'help',
  'portrait',
  'landscape',
  'trail',
  'door',
  'search',
  'axe',
  'market',
] as const;
export type Mark = (typeof marks)[number];
export const tilePixels = 72;
export const atlasColumns = 12;
export const sign = (name: Mark) => '@' + name;
export const supplies: Mark[] = [
  'wood',
  'pole',
  'straw',
  'cement',
  'gravel',
  'brick',
  'twine',
  'nails',
  'cloth',
  'clay',
  'stack',
  'fence',
  'straw',
  'plaster',
  'brick',
  'fence',
  'axe',
  'cloth',
  'tile',
  'gravel',
];
export const symbols = [...Array.from({ length: 36 }, (_, i) => 'kit' + i), ...marks.map(sign)];
export function frames(register: (id: string, x: number, y: number, size: number) => void) {
  symbols.forEach((id, i) =>
    register(
      id,
      (i % atlasColumns) * tilePixels,
      Math.floor(i / atlasColumns) * tilePixels,
      tilePixels,
    ),
  );
}
export function petCommandIcon(action: string, cat: boolean) {
  if (action === 'sit' && cat) return sign('catsit');
  if (action === 'follow') return sign('trail');
  return 'cmd' + action;
}
export function weatherIcon(weather: number) {
  const names: Mark[] = [
    'cloud',
    'sunny',
    'cloud',
    'rain',
    'rain',
    'storm',
    'snow',
    'wind',
    'mist',
    'sunbeam',
    'snow',
    'snow',
    'wind',
    'mist',
    'sunny',
  ];
  return sign(names[weather] ?? 'cloud');
}

// A caption is retained where the symbol alone would hide a cost, an
// irreversible consequence or a choice between two similar actions. The
// original Chinese label is also used by keyboard and screen-reader users.
const pictures: Record<string, string> = {
  scenery: '@landscape',
  'quiet-country': '@landscape',
  'ride-quiet': '@landscape',
  'back-walk': '@back',
  'back-shop': 'market',
  'return-garden': '@orchard',
  return: 'art12',
  home: 'art12',
  leave: '@door',
  whole: '@orchard',
  bug: '@bug',
  pasture: 'barn',
  pond: 'koi',
  diary: '@notes',
  'cabin-next': '@skip',
  insects: '@bug',
  'stand-up': '@stand',
  ride: '@horse',
  residents: 'almanac',
  'prev-page': '@back',
  'next-page': '@next',
  'diary-edit': '@draw',
  'diary-write': '@notes',
  paste: '@copy',
  'copy-yard': '@copy',
  preview: '@eye',
  retry: '@redo',
  'rank-refresh': '@redo',
  daily: '@sunny',
  weekly: '@calendar',
  draw: 'wheel',
  announcements: 'mailbox',
  gallery: 'almanac',
  'plants-book': '@flower',
  'weather-book': '@sunbeam',
  bloom: '@flower',
  'calendar-shop': 'market',
  'map-shop': 'market',
  'buy-seed': 'market',
  'go-home': 'art12',
  album: 'almanac',
  'credits-back': 'art14',
  'close-calendar': '@check',
  help: '@help',
  'build-guide': '@help',
  'turn-view': '@orbit',
  orientation: '@rotate',
  'frame-box': '@select',
  'undo-edit': '@undo',
  'cycle-layer': '@layers',
  paint: '@paint',
  'leave-site': '@orchard',
  'new-plan': '@plan',
  'continue-buy': '@back',
  'place-supply': '@pin',
  'edit-built': '@shift',
  'adjust-build': '@back',
  'walk-to': '@steps',
  'walk-piece': '@steps',
  'prev-built': '@back',
  'next-built': '@next',
  'cancel-preview': '@close',
  'build-more': '@work',
  'back-box': '@back',
  'reset-box': '@undo',
  'map-pan-0': '@back',
  'map-pan-1': '@next',
  'map-pan-2': '@up',
  'map-pan-3': '@down',
  plant: 'market',
  locate: '@pin',
  choose: '@seeds',
  'finish-world': '@back',
  'bulletin-refresh': '@redo',
  'retry-diary': '@redo',
  like: '@heart',
  credits: '@info',
  resume: '@play',
  learn: '@check',
  'cities-next': '@next',
};
const side: Record<string, string> = {
  'bulletin-retry': '@redo',
  'confirm-kind': '@check',
  'shop-feed': 'market',
  'demo-spin': 'wheel',
  'row-quantity': '@seeds',
  'map-build': '@work',
  sow: 'art10',
  'supply-return': '@undo',
  settle: 'art12',
  'skip-build': '@album',
  'save-ticket': '@save',
  'growth-info': '@calendar',
  share: '@send',
  read: '@door',
  visit: '@steps',
  booth: 'market',
  trial: '@eye',
  claim: '@gift',
  'confirm-expand': '@expand',
  expand: '@expand',
  boost: '@time',
  'apply-boost': '@time',
  publish: '@send',
  'publish-basic': '@send',
  unpublish: '@lock',
  'apply-rhythm': '@sunbeam',
  calendar: '@calendar',
  rhythm: '@sunbeam',
  'weather-tickets': '@cloud',
  'diary-delete': '@bin',
  'diary-save': '@save',
  input: '@draw',
  crouch: '@view',
  sprinkle: '@fish',
  boat: '@boat',
  'boat-view': '@eye',
  'ride-view': '@eye',
  dismount: '@steps',
  gait: '@horse',
  watch: '@video',
  bonus: '@video',
  extra: '@video',
  'bulletin-claim': '@gift',
  'pay-spin': 'art9',
  'draw-prize': 'wheel',
  sell: 'art9',
  'open-coins': 'art9',
  'map-nearby': '@pin',
  'water-row': 'watercan',
  'select-seed': 'satchel',
  'use-feed': 'feed0',
  'all-pets': 'paw',
  'return-seed': '@back',
  confirm: '@check',
  'try-deck': 'kit0',
  'try-dryer': 'kit24',
  pack: '@pack',
  'edit-piece': '@shift',
  'buy-supply': '@cart',
  craft: '@work',
  'stop-work': '@close',
  'keep-work': '@work',
  'return-stock': '@pack',
  'confirm-build': '@work',
  'earn-build': 'art8',
  'work-step': '@work',
  'repeat-build': '@redo',
  'supply-build': '@work',
  'move-box': '@shift',
  'save-box': '@save',
  erase: '@bin',
  'keep-sketch': '@back',
  'dry-action': 'kit24',
};
const tabs: Record<string, string[]> = {
  section: ['@flower', '@sprout', 'kit22', 'hut', '@fence', '@cloud', '@time', '@bag'],
  rank: ['@heart', '@door', '@steps'],
  bag: ['@seeds', 'art10', '@orchard'],
  plans: ['kit0', 'kit6', 'kit12', 'kit17', 'kit31', '@plan'],
  tab: ['@orchard', '@time', '@cat', '@dog', '@coat'],
  grade: ['@seeds', 'art10', '@orchard'],
  shelf: ['@wood', '@stack', 'kit18', '@bag'],
};
export function buttonArt(id: string, label: string): [string, string] | undefined {
  if (!label) return;
  if (id === 'work-step' && label.startsWith('自动完成')) return ['@skip', '自动完成'];
  if (label === '‹' || label === '›') return [label === '‹' ? '@back' : '@next', ''];
  if (id === 'befriend') return [label.includes('鱼') ? '@eye' : 'cmdgreet', label];
  if (id === 'care') {
    if (label.startsWith('差 ')) return ['art9', label];
    const key = label.includes('放养')
      ? '@fish'
      : label.includes('领养')
        ? '@heart'
        : label.includes('喂食')
          ? '@seeds'
          : label.includes('再来')
            ? '@time'
            : 'art9';
    return [key, label];
  }
  if (id === 'row') return [label.includes('排') ? '@seeds' : '@sprout', label];
  if (id === 'apply-style')
    return [/买|还差/.test(label) ? '@cart' : label.includes('占用') ? '@lock' : '@check', label];
  if (id === 'clear-style') return ['@undo', ''];
  if (id === 'yes') return [label === '删除' ? '@bin' : '@close', label];
  if (id === 'dismiss-prizes') return ['@check', ''];
  if (id.startsWith('claim-'))
    return [label === '领取' ? '@gift' : label === '已领' ? '@check' : '@time', ''];
  if (id.startsWith('visit-')) return [label === '自己' ? '@portrait' : '@steps', ''];
  if (/^apply-[01]$/.test(id)) return [label === '施肥' ? 'feed' + id.slice(-1) : 'market', label];
  if (id === 'supplies' || id === 'building-shop') return ['@store', '建材'];
  if (id === 'arrange') return ['@shift', '整理'];
  if (id === 'stamp') return ['@plan', '到院里试摆'];
  if (id === 'change-sketch') return [label.includes('删除') ? '@bin' : '@save', label];
  if (id === 'redraw') return ['@select', '重新框选'];
  if (id === 'map-zoom') return [label === '看全园' ? 'map' : 'lens', ''];
  const key = pictures[id];
  if (key) return [key, ''];
  if (id === 'close') {
    if (label === '×') return ['@close', ''];
    if (label === '图册') return ['@album', ''];
    if (label === '稍后再建') return ['@time', label];
    return ['@back', ''];
  }
  if (id === 'start') return ['@play', ''];
  if (id === 'rest') return [label === '躺下' ? '@bed' : '@stand', ''];
  if (id === 'cabin-music') return [label === '音乐关' ? '@silent' : '@music', ''];
  if (id === 'theme')
    return [label === '白天' ? 'sun' : label === '星夜' ? 'moon' : '@time', label];
  if (id === 'estates') return ['@globe', label.split('·').pop()!.trim()];
  if (id === 'choose-city')
    return label.includes('视频')
      ? ['@video', label]
      : [label.includes('园') ? '@orchard' : '@pin', label];
  if (id === 'continue') return [label.includes('备料') ? '@bill' : '@orchard', label];
  if (id === 'overhead') return [label === '斜看' ? '@perspective' : '@above', ''];
  if (id === 'hide-roof') return [label === '看顶' ? '@roof' : '@peel', ''];
  if (id === 'plan-check') return [label === '确认调整' ? '@check' : '@bill', label];
  if (id === 'music' || id === 'sound' || id === 'buzz' || id === 'reduced')
    return [label === '开启' ? '@switch' : '@off', ''];
  if (id === 'no' && label === '取消') return ['@close', ''];
  if (id === 'use-piece') {
    const action = label.includes('坐')
      ? '@sit'
      : label.includes('灯')
        ? '@light'
        : label.includes('火')
          ? '@flame'
          : /浇|水/.test(label)
            ? 'watercan'
            : /晾|果干/.test(label)
              ? 'kit24'
              : label.includes('卖')
                ? 'market'
                : /窝|伙伴/.test(label)
                  ? 'paw'
                  : '@eye';
    return [action, label];
  }
  if (label.includes('上一页') || label === '上一条' || label === '上一件') return ['@back', ''];
  if (label.includes('下一页') || label === '下一条' || label === '下一件') return ['@next', ''];
  const split = id.indexOf('-');
  const tile = split > 0 ? tabs[id.slice(0, split)]?.[Number(id.slice(split + 1))] : undefined;
  if (tile) {
    if (id.startsWith('bag-')) return [tile, label.split(' ').pop()!];
    if (id.startsWith('rank-')) return [tile, label.replace('榜', '')];
    return [tile, /^(shelf|section)-/.test(id) ? label : ''];
  }
  if (side[id]) return [side[id], label];
}
