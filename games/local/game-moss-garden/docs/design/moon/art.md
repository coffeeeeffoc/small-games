# 一行一只兔 · 美术与声音

2026-12-24。文中路径以游戏根目录为起点。设计与交付图见[交互总图](atlas.html)和[上架资料](../../../publishing/STATUS.md)。

图像使用内置 ImageGen 生成。首页白兔是角色和风格参考，标题独立绘制，兔子采用第二轮透明底输出。夜空延伸为两套场景，横版宣传图重新构图得到方版。保留原生成图，发布使用 Sharp 导出的 PNG、WebP 和 JPG。封面是角色插画，真实布局见游戏内截图。大图输出由 1672×941 转为 1920×1080，方图由 1254×1254 转为 1440×1440。背景和界面图集的原点及单元尺寸见 `src/paint.ts` 与 `src/board.ts`。

本版使用 Sound 生成原创背景乐和反馈素材，由 FFmpeg 转为 MP3。静音与减少动态分别可选。没有引用外部唱片或素材库。

| 文件                                          | 时长   | 用途                                           |
| --------------------------------------------- | ------ | ---------------------------------------------- |
| [meadow.mp3](../../../assets/moon/meadow.mp3) | 48 秒  | 轻柔的夜间牧场钢琴背景乐，宣传片也使用这段录音 |
| [pop.mp3](../../../assets/moon/pop.mp3)       | 0.6 秒 | 小兔落子                                       |
| [pencil.mp3](../../../assets/moon/pencil.mp3) | 0.6 秒 | 排除记号                                       |
| [stars.mp3](../../../assets/moon/stars.mp3)   | 1.8 秒 | 完成谜题或获得奖励                             |

## 图像提示词

### 首页 · `assets/moon/meadow.webp`

```text
Use case: illustration-story. Create ONE original polished, premium full bleed vertical smartphone game home screen illustration, aspect ratio 9:19 or 1:2 tall portrait. NO text, NO lettering, NO UI, NO frames, NO logos. It will be used as a background with programmatic typography added later. Cozy whimsical moonlit alpine meadow in a premium hand painted gouache storybook with tactile tiny brush marks, sumptuous depth, brilliant rim light, rich vibrant deep ultramarine and teal, gold. The hero vignette must fit ONLY the middle third of the tall composition, between 25% and 58% from top. One incredibly cute chubby snowy white little rabbit with asymmetrical upright pink ears, shiny dark round eyes, rosy cheeks, wearing a short bright scarlet red scarf with ONE little gold five-point star clasp. It leans forward smiling behind a small chunky wooden square puzzle board of pastel multicoloured mint peach butter and lilac square lawn tiles in front of it, placing a tiny rabbit-shaped white game piece with its paw. Couple of little star flowers. Behind bunny a huge glowing round vanilla-gold moon with soft craters at upper right of the middle, blue mountain ridges, pines, and a tiny warmly lit chalet far left. Golden twinkling fireflies. Top 23 percent MUST be restful dark deep indigo starry sky with just fine gold star flecks and the faintest drifting wisps at outer edges to leave room for later title. Lower 39 percent is shady dark cobalt meadow with tiny glowing flowers, leaves and mushrooms framing the outer edges, much darker simple quiet middle to leave room for buttons later. No busy elements in upper and lower areas. Affectionate, superbly detailed yet clean iconic silhouette, inviting and tactile, boutique picture book. No element of the character cropped. No text anywhere.
```

### 通用背景 · `assets/moon/night.webp`

```text
Use case: illustration-story. Adapt the supplied original moonlit meadow artwork as a background plate for an internal portrait puzzle screen. Preserve the beautiful dark navy sky, tiny gold star sprinkles, moonlit illustrated alpine mountains, glowing cabin, and deep blue bottom gravel and wildflowers. VERY IMPORTANT: Completely remove the bunny, puzzle board, and every character, leave a softly textured low contrast DEEP SAPPHIRE BLUE unoccupied central area where gameplay will go. Move the mountains UP to the TOP FIFTH of the image, as a small diorama of a cozy warmly glowing tiny cottage on the upper left and a vanilla moon upper right just over a row of indigo fir trees with twinkling fireflies. Paint just two pretty sprigs of mushrooms and gold bell-shaped flowers in the very lower corners only, small, framing the foreground. Middle 65% vertically and 90% across is clear soft dark denim gradient with the faintest flecks. Luxe hand-painted cozy children's adventure game. Tall smartphone wallpaper aspect 1:2. No lettering, no UI, no borders, no rabbits, no board.
```

### 丁香晚霞与松林晨雾 · `assets/moon/scenes.webp`

```text
Use case: illustration-story. Make a 1:1 SQUARE game environment atlas, consisting of exactly TWO separate 1:2 portrait background paintings side by side with a precise straight vertical seam down center. Left art from 0 to 50%, right art 50 to 100%, zero border or gutter. Both are premium painterly portrait wallpapers intended to be separate in-game background unlocks. Strictly keep the reference's arrangement, dark overall value and quiet negative space. The horizon/mountains and miniature landscape occupy ONLY the UPPER 22% of each panel; bottom 78% of each is soft, gently dappled, EMPTY dark blue, except tiny framing sprigs of flora, one little luminous mushroom at bottom left and right corners.
LEFT half is a new magical lavender wisteria-covered rural hillside at violet dusk, glowing pearl pink crescent moon and stars in plum sky, little cozy wood windmill on the left among lavender blooms and tiny cottage lights, silhouetted purple pine woods and far blue mountains. Soft rich low-contrast dark blueberry purple center and bottom.
RIGHT half is a new misty emerald forested valley at dawn with narrow golden sun coming up, tiny log cabin amongst dark green pines, water mill and a little bridge high up, mint fireflies, deep soft dark petrol-green and midnight aqua low contrast center.
Enchanting cozy rich hand-painted storybook gouache lighting, fantastically beautiful but readable dark backgrounds on which we will draw text and board later. Crisp distant interesting scenes at the very top, very simple and dark rest. No graphics, no characters, no UI, no text, no letters, no frames or lines. SQUARE image, two very tall panels.
```

### 标题字 · `assets/moon/title.png`

```text
Use case: logo-brand. Produce a hand-lettered Chinese game title graphic on a completely transparent background for an original moonlit rabbit meadow mobile puzzle game. Only text is exactly FIVE Simplified Chinese characters “一行一只兔” on ONE single gently arched horizontal line. Spell carefully from left to right: 一 行 一 只 兔. Large charming chunky brush lettering, puffy rounded strokes, terminals round and handpainted, lightly playful angles. Upper faces are warm luminous moon ivory cream with golden honey lower tips and delicate painted texture and small highlights. Thin amber dimensional side then deep navy indigo thick outer outline to pop over night sky. Tiny pink and white rabbit ears sprout from the top right of the final character, a golden five-point star and two little sparkles at either end framing the title. Bold legible adorable premium casual game logotype. No other words or numbers. No visual background, NO banner, no badge, no separate character, no logo plaque. Only one graphic, perfectly centered, compact vertical padding. Very wide horizontal 3:1 format, PNG transparency outside the title silhouette.
```

### 九种小兔形象与状态 · 初始画稿

```text
Use case: stylized-concept. Game sprite sheet, square image, fully transparent background. Using only the illustrated rabbit in the reference image as style inspiration, make exactly NINE different adorable little rabbit tokens in a precisely spaced 3 columns by 3 rows square grid of nine equally sized slots. Each is a full bust front-facing fluffy round bunny with tiny paws, big shiny eyes, small round head and ears, like deluxe designer toy game pieces in a hand painted mobile game. Bold dark warm indigo outline for strong contrast at 40px, lovely golden rim light and sticker-like highlights, no outlines around slots, NO text, NO backing, no gridlines, no overlapping. Each rabbit including ears entirely within the middle 84 percent of its own slot, even generous transparent margin all around, empty channels at precisely 1/3 and 2/3 both horizontally and vertically for automatic cutting. First row: A) white bunny with asymmetric pink ears and red scarf with one gold star clasp like reference smiling directly at viewer B) honey tan lop-eared bunny with jade-green neck bow C) black and white panda patterned bunny with purple scarf. Second row: D) rosy pink bunny with a daisy behind ear E) slate blue bunny with gold star crown F) white bunny wearing a strawberry red mushroom hat. Third row: G) same white red scarf rabbit as A, joyfully laughing and lifting arms eyes closed H) same white red scarf rabbit as A looking puzzled head tilted and paw at chin I) same white red scarf rabbit as A peacefully sleeping. Perfect alignment 3x3. Do not draw other objects or a ground plane. Transparent background.
```

### 小兔图集 · `assets/moon/rabbits.png`

```text
Use case: background-extraction. Image 1 is the edit target. Produce a game sprite atlas with a COMPLETELY TRANSPARENT alpha background. Precisely preserve the nine adorable bunny designs, their order, colors and dark clean outlines. Remove all white or translucent light background, remove all shadows, haze, rectangles or white outside the silhouette of each sticker. Like nine individual die-cut toy stickers floating on NOTHING. Increase the empty transparent spacing slightly. Each fully contained, sized at 82% of the slot; arranged in a uniform 3 by 3 grid centered in each square cell, with perfectly empty gaps at thirds vertically and horizontally. Transparent PNG, no letters, no background, absolutely NO shadow outside any contour.
```

### 操作图标 · `assets/moon/tools.png`

```text
Use case: stylized-concept. Create a square 4 by 4 grid of SIXTEEN polished illustrated UI inventory icons for this original moonlit rabbit game, a PNG with transparent background. Super appealing, readable at small size, shaped as tiny handcrafted toys in the reference art's gouache style. Saturated teal, red, honey yellow, ivory and turquoise; strong indigo outline, crisp white glints, fine gold trim, tactile materials. All icons MUST have similar size and visual weight, perfectly centered in an exact grid. Every sprite is isolated inside the middle 75% of its own slot leaving wide completely empty vertical and horizontal gutters at exactly 25%, 50%, 75% of canvas for perfect slicing. No circle containers, no framing, no letters, numbers or text anywhere.
Order is important. Row one left to right: a bright golden five-point star token; an open storybook with bookmark; a pastel folded adventure map with a red pin; a blue mechanical alarm clock with two gold bells.
Row two: a red calendar with a yellow star; a big gift box blue with a red bow; a colorful lucky prize wheel; a small old fashioned shop awning with a star sign.
Row three: a golden trophy cup; a blue travel backpack with carrot; two crossed bright red and blue racing flags; a closed cream envelope with a red star seal.
Row four: a glowing yellow light bulb; a turquoise curved UNDO arrow; a bold red X made of two colored pencils; a gold and blue settings cog.
Transparent background, no shadows outside each icon silhouette, NO grid lines, NO labels. No rabbit characters.
```

### 棋盘纹理 · `assets/moon/tiles.webp`

```text
Use case: stylized-concept. Create a single square mobile puzzle game tile texture atlas. Take as reference ONLY the cute individually colored pastel tiles in the wooden puzzle board in this picture. Draw 9 square texture swatches in a perfect 3x3 grid, pure top down flat orthographic view. All touching, no gutters and no artificial grid lines. Each square fills one full third in both directions. Flat soft felted wool grass with very fine beautiful painterly fibers, light coming softly from the upper left. Center each swatch with a tiny subtle, barely visible imprinted 2-leaf sprout or 5-petal flower symbol, entirely monochrome, only 8 percent darker than the base felt, like an embossed pattern. No high contrast marks that can distract the player. All colors are clearly different. Top row exactly: mint seafoam green, coral peach, soft violet lavender. Middle row: sunny butter yellow, sky blue, pink rose. Bottom row: lime green, pale oat beige, warm honey-brown wood grain with no symbol. Absolutely no separate objects, no bunnies, no picture frames, NO borders, NO captions, NO text or letters, no perspective. Equal size perfectly aligned three rows and three columns.
```

### 应用图标 · `publishing/icon/moon-1024.png` 与 `assets/moon/icon.png`

```text
为本游戏制作 TapTap 上架图标。方图 · 不低于 512×512 px · JPG/PNG；建议输出 1024×1024 PNG。不得使用白底、黑底或透明底，不自行切圆角。主体和美术风格与游戏一致，缩小后仍清晰可辨，无额外文字、水印或平台标志。Use the reference illustration only for the character design, painting style and palette. Entirely new tightly framed square full bleed graphic icon for the rabbit puzzle game. Enormous adorable joyful snowy white fluffy bunny head, upright pink ear on the left, bent right ear pointing right, round shining dark eyes, rosy cheeks, tiny open smile, red scarf and gold star clasp. Paws hold one tiny rabbit pawn, lower edge shows just the front of a colorful square mint and apricot and lavender tile puzzle. Character fills 85% of frame, close up and extremely readable. Behind its ears a luminous honey full moon rim in upper right against deep sapphire starry sky. Bold shapes, intricate gouache fur highlights, charming high-end children's storybook painting. No border, no rounded corners, no words.
```

### 横版封面 · `publishing/promo/images/meadow-1920x1080.jpg`

```text
Use case: ads-marketing. Compose a stunning original WIDE 16:9 landscape panoramic, 2048x1152 premium promotional key art illustration for a cozy logical puzzle game. Image 1 is the character, location, texture and lighting reference. Image 2 is the ACTUAL Chinese wordmark, match it exactly in style and text. Render the exact five Chinese characters “一行一只兔” once, as a big bold puffy gold-cream hand illustrated title outlined dark navy in a single line in the upper middle LEFT of the image, gently curved and flanked with two gold stars. No other text of any kind. No logo rectangle, no app icon, no badges, no user interface and no watermarks.
Scene: beautiful deep starry blue and teal alpine meadow and golden moon. On the right half an adorable white plump rabbit with asymmetric ears, pink cheeks, bright red scarf with gold star clasp, leaning over a square 4x4 tile logic puzzle board in the foreground, one paw thoughtfully placing a miniature bunny token. Show pastel mint green, apricot, yellow and lavender clusters of adjacent square grass tiles on the board as in image 1. A small wooden cottage with welcoming light in windows on the left below the title, delicate layered pine trees and mountains behind, yellow fireflies tracing swooping arcs between little flowers, and a few foreground red mushrooms at bottom left. Vivid warm rim light from the vanilla full moon behind the ears. Wide, rich, cinematic and appealing, painterly gouache texture, deep layers, clear silhouette, high-end storybook illustration. Keep a generous safety margin around the title and the bunny's ears, don't crop the board. Widescreen.
```

### 方版封面 · `publishing/promo/images/meadow-1440.jpg`

```text
Use case: aspect ratio recompose. Recompose this same exact detailed Chinese game key art in a perfectly SQUARE 1:1 format high resolution, target 1536x1536. The landscape image is the reference. Same moonlit alpine meadow, warm lit cottage, mushrooms and glowing fireflies, plump white rabbit with red scarf and gold star clasp behind a little 4x4 square puzzle with 16 pastel lawn tile cells, playing a white bunny pawn. Show the full board. Same expressive painterly brushstrokes, enchanting navy palette, glorious full moon. Place the EXACT SAME five Chinese characters “一行一只兔” in one arch across the top of the square in the same glowy cream gold chunky lettering, make sure every stroke is accurate especially the second character 行 and final 兔. No additional lettering, no logo badges, no UI. Keep the title and ears fully clear and separated. Beautiful balanced square poster, front facing tender expression, no borders.
```
