# 词屿视觉与声音素材记录

2026-12-24 · 2.0.0 本地重构。以下为本轮创作输入。首页、图标、宣传封面与宣传片均使用同一名信使海鸥和海岸场景。实际游戏截图与操作录屏另由本地浏览器运行采集。

## 声音

木质轻响、水滴、盖章由 Sound 生成独立的非音乐短音效，剪取单次触发，分别保存在 `assets/ui/wood.wav`、`drop.wav`、`ink.wav`。无背景音乐。词汇发音使用单独标注来源的既有录音，详见[数据说明](data.md)。

## 插画

ImageGen 生成原画。游戏资源转换为 WebP，宣传封面按目标像素输出 JPG。先制作白天海岸与印章，再用参考画面制作同场景的晚霞和夜景、游戏图标及两种画幅的标题插画。

### 首页海岸 · assets/ui/coast.webp

```text
Full-bleed 2:1 very wide landscape illustration for an original Chinese word-learning game's home screen, polished Japanese travel poster meets warm hand-painted gouache, tactile silk screen print on lightly grainy paper, sophisticated, detailed, charming for both adults and children. NO words, no logo, no letters, no layout or UI. A sunlit seaside bookstore village on a small rocky island, tall distinctive ivory lighthouse with vermilion red cap and teal shutters on the right third, white buildings with warm tiled roofs and little trees and pines, sunlit path winding to a tiny wooden pier. Deep turquoise ocean with light jade shallows, little white sailboat, scattered flecks of sunlight, distant hazy headlands, pale aqua sky with warm ivory clouds. Hero in the left foreground: one beautiful expressive natural-proportioned white seagull flying rightward with wings outspread, small deep teal bandana tied at neck and a miniature honey tan leather postman's satchel with brass clasp, a cream letter bearing red wax seal held in its golden yellow beak. Keep gull fully visible in the left half at middle height, about 39 percent of image width, lighthouse fully visible on right; both subjects are centered vertically. Uplifting, airy, attractive silhouettes and clear negative spaces, rich sophisticated palette. Illustrated editorial picture book, crisp shapes and painterly shadows. No frame, no text, no border, no UI.
```

### 手绘印章图集 · assets/ui/stamps.webp

```text
Create a square 4 by 4 sprite sheet of exactly 16 separate inventory icons for this travel journal game. Transparent background. Use the reference only for the sunlit gouache illustration style and color harmony. Each icon is a single iconic physical object, lovingly hand painted, slightly angled, warm gouache with a few bold thick ink outline accents and highlights, vibrant deep teal, orange, jade, golden ochre, cream and rich navy. Each occupies the inner 76 percent of its own square cell. All cells equal size, 4 equally spaced rows and 4 equally spaced columns, centers strictly aligned to a regular grid. No adjacent objects touching. No labels, no writing or text except two alphabet letters on letter tiles. No frames, no extra dots, no backgrounds. Exact object order, left to right:
Row 1: open hardback teal book with red bookmark; two overlapping vocabulary cards with letter A; golden brass round compass with red needle; a cream envelope with red wax seal.
Row 2: three ivory chunky letter tiles A B C piled together; vintage teal over-ear headphones; yellow sharpened pencil on a small notepad; interlocking teal and orange jigsaw pieces.
Row 3: a tiny elegant sailboat with orange and ivory striped sail; two crossed pirate cutlasses; shiny golden trophy with star; red and cream striped seaside market stall with awning.
Row 4: leather travel satchel; round eight section colorful spin prize wheel with pointer at the top; rolled parchment treasure map with dotted trail; white seagull head with golden beak wearing teal bandana just as in reference.
This is a precision game sprite atlas on transparent, isolated elements. Vertical and horizontal alignment must be exact.
```

### 晚霞与夜航 · assets/ui/almanac.webp

```text
Create a perfectly square diptych, exactly two 2:1 wide horizontal illustrations stacked vertically edge to edge, no gap no frame. These are two distinct unlockable alternate worlds for this illustrated travel word game. Maintain exactly the same gouache style, painterly details and seagull mail courier with teal scarf and leather satchel carrying a wax sealed letter as in the reference, facing right. Each panel is a complete beautiful wide scene. Top half full width: amber sunset over a Mediterranean cliffside fishing town with terracotta tiled roofs, sun disc, apricot and rosy orange sky, glittering sea, one charming red and ivory lighthouse on right, deep shadows. Seagull mail courier flying across the left third. Bottom half full width: indigo night sky with many stars, slim crescent moon and streak of aurora, luminous pale teal sparkles on ultramarine waves, lantern light from the bookshop windows and beautiful beams from a striped lighthouse on right side, cool palette with golden detail, white gull courier in flight on the left. Each panel should read at small size. Ensure both birds' heads and envelopes are near Y=25% and Y=75%. No words, no UI, no dividers.
```

### 游戏图标 · publishing/icon/ciyu-1024.png

```text
为本游戏制作 TapTap 上架图标。方图 · 不低于 512×512 px · JPG/PNG；建议输出 1024×1024 PNG。不得使用白底、黑底或透明底，不自行切圆角。主体和美术风格与游戏一致，缩小后仍清晰可辨，无额外文字、水印或平台标志。Square full bleed. An iconic close-up portrait crop of the adorable friendly white seagull courier from the reference in profile facing right. Teal neck scarf flying out to the left, bright eye with highlights, holding ONE warm ivory square chunky wooden alphabet tile bearing a dark teal capital A, gripping the corner in its small yellow beak. Both tile and head very large, filling 90% of frame. Pale clouds in vibrant teal and turquoise sky, a sunlit small red lighthouse and deep blue ocean behind. Bold cut paper shapes, rich gouache brushwork, hand painted screenprint highlights, slightly textured travel poster paper exactly like the reference, clean and extremely legible at 48px, no outline frame, no UI, no lettering besides the one A.
```

### 横版封面 · publishing/promo/images/ciyu-landscape.jpg

```text
Make a distinct polished landscape 16:9 full bleed promotional cover illustration for this original Chinese vocabulary game. Keep the identical charming white mail gull in teal scarf flying towards a vermilion lighthouse on a sunny little island village in the same expressive vintage gouache travel poster style, a sparkling turquoise sea, a sailing boat and sunstruck clouds. Compose an attractive new scene with a clear focus on the gull (entire body and both wings, a letter in its beak, richly detailed), in the left lower foreground, the lighthouse village winding up a cliff at right, and generous negative space in the light aqua/ivory cloud sky above the gull, for the prominent Chinese title. Include ONLY two calligraphic Chinese title characters “词屿” LARGE and elegantly hand painted in very dark teal ink with dramatic brush ends in this upper space. Extremely legible correct strokes. No other text, no other symbols or icons, no logo mark, no English, no tag lines, no frame, no UI. Balanced composition, rich and immersive, all subjects comfortably in frame. Wide 16:9.
```

### 方版封面 · publishing/promo/images/ciyu-square.jpg

```text
Recompose this game's promotional art as a true SQUARE 1:1 full bleed picture without stretching. Keep same art and the exact two Chinese characters 词屿 in the dark teal painted brush title. Recompose so the gull with satchel and letter fills the left center and the red-capped lighthouse hill and village are in the right half, the gilded teal sea at bottom and the brush title comfortably legible upper left in the sky. Show both wing tips, the whole title, the lighthouse. No icon, frame, UI, text besides 词屿, or graphic overlays. Rich vintage travel poster book illustration. Square.
```
