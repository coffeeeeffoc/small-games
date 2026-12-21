# 云港美术来源和制作记录

本次按玩家要求重新设计。美术由本会话用内置 ImageGen 创作，参考材料为本次原创角色和互动总图。未导入第三方人物、现成游戏切图、品牌标志或商业曲库。美术用于此仓库的本游戏和上架物料。发行主体仍需按实际平台要求核对权利及生成内容声明。

设计用 concept、pages 导出为同目录 JPEG，对照用的画面没有作为完整场景贴图塞进运行时。背景以 JPEG 导出，人物、机艇、标志、零件和图标保留透明通道并压缩成 PNG。画面内人物由分姿势图集、开伞绳索、落地回弹、救援表情和风向运动组合。背景、界面、球、计分、粒子和操作响应在游戏中独立绘制。音效和音乐由游戏目录下的 `tools/score.mjs` 合成并用 FFmpeg 编码。

封面从同一角色和标题重新构图，横版图是方版图的参考。图标不带平台标志。导出时保留源文件、使用 Sharp 缩放和编码。原图编号只作制作记录，游戏运行不需要访问用户目录。

## 本轮图像生成提示词

### concept

源图 `exec-903e36c6-621f-41b8-a8e4-86a2bac3818a.png`

```text
Use case: ui-mockup. A production mobile arcade game art direction sheet. Generate one WIDE 3:2 landscape image arranged as exactly THREE side-by-side equally sized, very tall slim portrait phone UI screenshots, no frames, no gutters. Three panels full bleed. The three screenshots belong to one original Chinese rescue game. Gorgeous luminous hand-painted animation, nostalgic island aviation adventure, unique visual identity, oceanic turquoise sky, ivory sunlit cumulus clouds, warm poppy-orange rescue equipment, dark marine blue ink, soft ivory canvas panels with brass, mint and yellow. Boutique Chinese mobile game art, beautifully legible bold outlines with generous breathing room, soft specular light. No emoji, no stock app look, no watermarks.
Left panel = home, very top slim player portrait and coin counter plus cute envelope and cog, upper quarter a big tilted custom two-line extruded Chinese logo “打破笼子” then “接住人” with tiny ivory pilot wings and a brass star, cream top text and golden bottom, deep blue outline. Center a stunning cinematic dynamic illustration, attractive young adult woman air rescue captain with windblown short chestnut hair, aviator goggles on her yellow helmet, warm smile, cream and teal bomber jacket, fluttering long vermilion scarf, leaning forward and reaching out from a small winged orange rescue hovercraft, floating green islands and coastal town below, a parachute. Dominant butter-orange pill button “出发” with a white triangular play, two smaller mode buttons for versus and endless below. At bottom one softly frosted ivory dock row of five colorful painted game icons, map, award cup, friends, store, task book.
Middle panel = actual 2D side-view breakout rescue gameplay on the same pretty sky with quiet spacious center and coastline towards bottom. Slim top HUD with hearts, rescued count 2/6, score and pause. Six little individual gold framed dark metal birdcages with small adorable goggled pilots inside dangling in two spaced rows of three, two are broken open, several small separated rounded teal and amber horizontal bricks below, a single small glowing white-gold ball with curved orange comet trail bouncing off one cage and a tiny aviator on a red/cream striped parachute descending to a sleek wing-shaped horizontal rescue bumper near bottom. Bottom frosted strip joystick slider with yellow handle and lightning button. No banner.
Right panel = level map. Small back arrow and header “航线图”, sweeping sky with floating island lighthouse and lush greenery, a dotted route curves up a chain of 6 round numbered polished markers, stars and a tiny plane marking the active stop, slim footer with preview and large yellow play button. Full-height polished phone screens, no decorative frame, no outside labels.
```

### pages

源图 `exec-8b142ce1-dd38-4e9d-956f-e2f9236050cc.png`

```text
Use case: ui-mockup. Image 1 shows the approved visual direction of our ORIGINAL arcade flight rescue game. Create a tightly organized sheet of twelve MORE mobile phone screens in that exact cohesive hand-painted animation game style. Landscape canvas, strictly 6 even columns x 2 rows grid, each tile fills its space, no device bezels, no margins, no labels around the sheet. Each screen vertical 1:2. Cream pearlescent round cards with a brass rim, sky blue gradient and seaside cloud island backdrops, dark navy crisp type, glossy polished amber buttons, red scarf captain and small wing motifs. In every full screen, clear back arrow, small winged ivory plaque title near top, illustrated icons, upright readable short Chinese labels; leave roomy areas. First row L to R 1. “暂停” card on translucent darkened breakout scene, elegant aviator portrait, large resume, then retry/settings/home icons. 2. “全员归队” golden stars happy pilot victory scores next button and home/retry/share. 3. “再试一次” sad pilot near a parachute, replay and small options. 4. “机库商店” with category tabs and illustrated themes and plane items laid in an airy two column catalog grid. 5. “幸运转盘” eight golden and turquoise segments, treasure box and coins, orange spin button. 6. “任务” weekly, daily, and growth goals in stack of medal mission rows and claim buttons. Second row L to R 1. “竞速” split screen pilots and VS, rows of modes. 2. “好友” online player directory, round avatars, crossed swords. 3. “信箱” letters, announcements and gift box claim. 4. “排行榜” pilot portraits, numbered gold silver bronze, list rows. 5. “设置” icon settings with green toggles. 6. “对战室” room number and two player seats with a VS symbol, ready and invite options. Consistent visual style, no extra writing.
```

### sky

源图 `exec-c983cae0-29b0-4a7e-a89a-ee34866b8fb0.png`

```text
Use case: stylized-concept. High resolution portrait 9:19 mobile game SKY BACKGROUND artwork. Original coastal air rescue fantasy. Hand-painted theatrical 2D animation background, impeccable, fresh summer air and depth. Glowing turquoise azure sky at the very top gradually fading into pale cerulean, creamy peach near horizon, big soft sunlit white towering clouds billowing inwards very slightly ONLY along the left and right edges and in lower third, a few tiny faraway birds. Keep top 65% of picture intentionally very open simple blue sky negative space, uninterrupted through the center for gameplay. LOW in frame at the left and right edges a whimsical small floating island inhabited by an ivory lighthouse with a red top, little sunlit cream stucco houses, curved tile roofs in red orange, rich leafy seaside greenery and cliffs, tiny airship anchored in distance far right. In lowest 18% dazzling ocean, boats far below, soft golden glints on turquoise water, distant warm hazy islands and clouds. Beautiful saturated but mellow animation art, believable painterly atmospheric lighting, finely drawn details on lighthouse and village, subtle natural brushwork, no harsh textures. Full bleed wallpaper only. No foreground characters or gameplay objects at all. No interface, no signs, text or border.
```

### port

源图 `exec-4b05a1cf-58e0-46d6-9d1e-fbc39405715e.png`

```text
A single portrait vertical 9:19 background painting for the landing screen of this original airline rescue mobile game. Use the first panel's vivid cerulean blue bay and sweeping white cumulus as palette and world reference. Draw ONLY the background, no people, no vehicles, no on-screen elements, no title. Brilliant sea breeze at noon, bright cyan blue gradient at top with sunbeams from the upper left, rolling, towering billows of majestic snowy white and warm peach-tinted cumulus along the sides of the screen, a few tiny seagulls in the sky. A gorgeous summery green coastal mountain headland dotted with sunlit sea cliffs and scarlet tile roofs of a tiny Mediterranean town and its white lighthouse on the FAR RIGHT EDGE about halfway up the screen on the seaside rocks. At the far left more distant green mountains and islands fading to indigo across the glittering blue sea. Lower half has beautiful turquoise bay and brilliant sunlight glinting in ribbons on its surface, tiny sailboats very far away. White clouds billowing into bottom corners. Full bleed. Hand-painted richly detailed 2D feature animation, theatrical depth, vibrant and nostalgic without being harsh, no foreground character, clear center. Absolutely no signage, lettering, UI, frames, cage, people, parachutes or aircraft.
```


### islands

源图 `exec-3c413138-1bfd-4992-b574-3397ef211b09.png`

```text
Use case: illustration-story. Image 1 reference. Produce just the painting of islands in the RIGHT (map) panel, sky adventure mobile game art background. Full bleed very tall 9:19 portrait composition. Remove ALL UI, text and routes. No numbers/icons or dotted lines. Hand-painted animation environment with high attention to detail, a bright sky over the soft turquoise ocean. Stack of lush floating islands stepping in a winding S from bottom to top, breathtaking perspective down to water. Bottom foreground tropical flowers, and orange-roofed flying boat rescue hangar on an island, windsock, wooden runway going to the right. Next island a natural stone arch. Another island with beautiful gentle waterfalls, cliff, windmill. At the top a lovely white lighthouse with a red roof, little cream village, on a floating rocky island framed by ivory cumulus clouds. Luminous, polished matching color scheme, gentle warm rim light, saturated blues, whimsical and clear for a winding level map. No people, letters, flags with signs, routes or overlay.
```

### vistas

源图 `exec-d5fd5f4d-4016-4189-9f28-c45f2f20874d.png`

```text
Use case: stylized-concept. Reference is one empty sky game backdrop. Produce one landscape sheet consisting of a single row of FOUR alternate tall vertical game background paintings side-by-side flush with no gutters, exactly 25 percent of width per painting. Total image approximately twice as wide as tall. Hand-painted 2D animated feature film art of fantasy floating islands and seascapes, nuanced polished, atmospheric sunlight and brushwork. Make sure the top 65% of each individual painting is mostly a smooth GRADIENT SKY, center open empty sky with clouds near edges, vary the famous landmarks IN THE LOWER THIRD ONLY, open above to allow lots of room for game play. LEFT TO RIGHT: 1. mint-green luminous aurora under deep teal night sky, a snowy alpine village with warm windows far below; 2. a soft rose orange-lavender sunset sky, cherry blossom islands with waterfalls and Japanese pagoda on cliff; 3. lilac indigo starry moonlit night sky, whimsical clocktower and shining windows of an intricate floating port city in the distance; 4. yellow summer sunlight over coral pink sand cloud desert with hot-air balloons near edge only, oasis with domes and palms far below. Absolutely no panels, UI, text, people, or watermarks.
```

### vistas2

源图 `exec-e8270497-209e-4c4c-ac13-87e169eae65a.png`

```text
Use case: stylized-concept. Image 1 is the sample illustration. Draw a clean landscape contact sheet of FOUR painted mobile sky backdrops, each portrait panel 1/4 of the total width and all the same full height. Single row, 4 exactly equal vertical columns, edge to edge, 2:1 sheet. Impeccable hand-painted adventure animation. Each picture is a luminous, soft GRADIENT SKY filling the top TWO THIRDS with one different whimsical animated fantasy landscape low down along the bottom 1/3. Leave the top center open and simple above every horizon for overlaying gameplay. From left to right: 1. Brilliant blue sky above lush tropical emerald jungle waterfalls plunging into a lagoon with a golden lost temple. 2. Dusty violet-blue sky with subtle fireworks near edges and a warm Chinese night floating lantern festival, glowing red oriental lanterns along roofs of a quaint town far below. 3. Pale blue-green translucent sky and snowy peaks with the gilded towers of a crystal ice castle below. 4. Sunset glow between towering apricot clouds with windmills and floating fields of golden wheat. Rich colors but gentle on eyes, sunlit cumulus, painterly detail, original artwork. No text, no people or birds, no UI, no frames, no gutters.
```

### pilot

源图 `exec-c7460c02-719b-445a-bd44-8da4aa9b4abc.png`

```text
Use case: precise-object-edit. Correct the anatomy of the large open hand in the foreground of this original animation cel. Currently the small finger is missing. It must have exactly FIVE visible fingers, one thumb pointing at upper left and four distinct fingers spreading out below the palm, including a little pinky, with natural knuckles and appropriate lengths and perspective in the same brown fingerless gloves. Preserve the appealing expressive adult face, orange craft, wing star, hair, goggles, red scarf, art style and transparent background. Clean drawing, high resolution alpha cutout. No added text or scenery.
```

### title

源图 `exec-43803ebd-e4dd-419c-bc39-c1c0641d21f4.png`

```text
Use case: logo-brand. Extract/redraw the logo in the upper left part of the first reference as a premium standalone Chinese mobile game TITLE illustration on TRANSPARENT background. Exact text in two lines "打破笼子" on top, "接住人" on the lower line. Check every Chinese character carefully, there are 4 + 3 = 7. First line chunky cream ivory lettering with light tan bevel, second in rich luminous golden amber yellow with orange bevel. Dark midnight marine ink edge and a thick navy extruded drop shadow, dynamism, slight upward angle, small cream pilot wings with a golden star in the center directly underneath. Authentic joyful sky adventure arcade game. Widescreen horizontal image, logo fills canvas, isolated cutout with clean silhouette, no clipping. No other text, no characters, no additional graphics or background.
```

### crew

源图 `exec-4ce91b4e-ac71-4369-b4c0-c58291b26060.png`

```text
Use case: game sprite sheet, transparent background. Use image 1 as stylistic guide. Exactly 16 isolated small full body character sprites, STRICT uniform grid of 4 columns x 4 rows, no objects between them, transparent space between each. Each row is a different ADULT rescue pilot, tiny but realistic warm expressive face, compact chibi human proportions about 2.6 heads tall. All in a painterly high production hand animated film style with thick defined dark outline, glossy golden pilot goggles, leather gloves and boots, fluttering scarf and detailed flight gear, frontal view.
For every row the four columns are different actions of the SAME person. Column 1 standing looking worried arms reaching to sides to grab cage bars (no bars), column 2 standing waving one hand above shoulder asking for help, column 3 airborne with arms raised fully to both sides gripping imaginary parachute straps (do NOT draw parachute, no strings), legs dangling, column 4 cheering happy leap, eyes closed with joy, mouth open.
First row woman with wavy chestnut hair, yellow helmet, teal flight suit, red scarf, same design as the reference. Second row young man messy dark brown hair orange helmet blue flying suit. Third row curly dark-skinned female mechanic blue helmet round glasses and amber overalls. Fourth row man with white helmet and green medical uniform. No text or badges, no props, no backdrop. Keep entire bodies including feet and hands inside each equal tile.
```

### symbols

源图 `exec-0f64a3d5-3e68-4dee-ada9-e1016c7eec45.png`

```text
Use case: game icons. Use image 1 as art direction only. Draw a beautiful game UI sprite sheet with a transparent background. A square exactly 4 columns by 4 rows grid of 16 individually isolated colorful illustrated aviation icons with dark blue-brown strong outlines, soft highlights and painterly animated movie detail, high contrast when small. No backdrop, surrounding badges or rectangles, no writing, no labels or numbers, no extra parts, no touching, ample uniform transparent breathing room all around every icon. Each icon centered in its own 1/4 by 1/4 cell, scaled to about 70% of cell.
Row 1 from left: folded colorful treasure map with red location pin, shining gold trophy cup, two smiling aviator friends one girl one man posing together, cute red and white striped awning shop.
Row 2: clipboard checklist with big green check, closed ivory mail envelope with red wax seal, chunky brass settings cog, gold round coin with star.
Row 3: crossed silver swords blue hilts, teal backpack, eight-section lucky prize spinning wheel with golden pointer, pair of chat bubbles.
Row 4: a glossy red heart, golden lightning bolt, golden star, red gift box with yellow bow.
16 distinct drawings, exactly this order, even grid and spacing, transparent outside the fully painted icons.
```


### faces

源图 `exec-e16d0751-0be8-46f5-a0f8-42311cdc007f.png`

```text
Use case: stylized-concept. Create 4 separate fully painted and isolated waist-up character portraits on TRANSPARENT background, in an exact two-by-two square grid of identical size on a wide canvas. Use image one for character style. Image two shows scene emotion references. Original animation film air rescue game. Consistent attractive adult woman in gold helmet, aviator goggles above her forehead, windblown chestnut curls, red scarf, teal bomber with cream shearling. Clear outlines, sunlit highlights, brass, vibrant colors, beautiful hand-painted faces. Four separate vignettes with clear space on all sides and no overlap. NO BACKGROUND, NO TEXT OR UI.
TOP LEFT captain smiling winking giving thumbs up. TOP RIGHT three teammates celebrating together shoulder-to-shoulder laughing with uplifted fists, captain between pilot in orange and dark skinned woman engineer with blue helmet. BOTTOM LEFT sad captain face propped on her two gloved hands pouting, a tiny blue drop over helmet. BOTTOM RIGHT intense side-by-side duel composition of the captain facing right on the left and a young adult man pilot in blue helmet facing left on the right, corner profile gaze meeting competitively with a wedge of empty space between. Avoid crosses and lettering.
```

### parts

源图 `exec-1c97215d-328b-44a7-9098-097d1904b272.png`

```text
Use case: game prop sprites, same animated art as image 1. A transparent sheet of game object assets in 2 columns and 3 rows, each sprite completely isolated and centered in its own equal cell. EXACTLY 6 individual assets, clear transparent space, no background, no text, no badges outside objects. Portrait orientation. Bright sunlit reflective brass, teal, warm orange, ivory, dark ink outlines; polished and legible toy-like hand painted design.
TOP LEFT: empty round golden bell-shaped metal aviary hanging cage like the one in middle panel, gold hook, strong brass upper and bottom rings with rivets, arches, large open empty front for us to insert characters, no animals or people, isolated with only a few dark vertical bars.
TOP RIGHT: unfurled red and cream striped parachute canopy alone, scalloped silk, no suspension ropes, no person.
MIDDLE LEFT: a wide horizontal winged orange catch paddle for breakout, cream pilot wings extend to both sides, brass rivets and a round star badge middle. Thin sleek, straight horizontal top surface.
MIDDLE RIGHT: small orange toy propeller monoplane with a winged star on the side facing upper right.
BOTTOM LEFT: glossy rounded oblong golden orange metal brick with two rivets, horizontal short rectangle viewed exactly from front.
BOTTOM RIGHT: same beautiful chunky rectangular brick, but in turquoise teal with brass rivets.
Avoid all medical crosses. Each stays within own cell.
```

### fleet

源图 `exec-17ac0ac7-6969-46e2-a6d8-aaf83fc17d7b.png`

```text
Design a production sprite sheet on true clean transparent background. Original cute nautical rescue jets in lush feature animation art, from the same game as the reference orange bumper. Wide 3:2 sheet, exactly 3 columns by 2 rows. Exactly six separate objects in equal cells with wide empty transparent gutters, no labels or words. Top row centered at y=25%, three independent compact single-seat futuristic rescue seaplanes in three-quarter view, slightly pointed to upper right, no people. Toy-like short wing span, cockpit and cute barrel shape, golden stars. At x=16.7% a deep cobalt blue whale jet with golden trim and white air intakes, x=50% a red sparrow seaplane with golden feathers, x=83.3% a mint green glider with glowing jade accents. Bottom row at y=75%: exactly three independent flat horizontal winged catch paddles like the winged board on the left center of the reference, perfectly straight front-on symmetric long wide 5:1 pinball bumpers, each paddle a different color matching the seaplane above it. Each winged paddle has a flat wide horizontal top, feathery wings outstretched either side, lacquered metal and gold trim with a centered five pointed gold star badge. Left blue, center red and golden, right jade green. Each item fits entirely inside its cell with margins, no overlaps, uniform heavy espresso outlines, saturated sunny colors, detailed reflections, clean highlights. No shadow on the background. No scenery. No other objects or text.
```

### icon

源图 `exec-f97fb039-6337-455c-b3ca-f994e05bc603.png`

```text
为本游戏制作 TapTap 上架图标。方图 · 不低于 512×512 px · JPG/PNG；建议输出 1024×1024 PNG。不得使用白底、黑底或透明底，不自行切圆角。主体和美术风格与游戏一致，缩小后仍清晰可辨，无额外文字、水印或平台标志。调整已有图标时，在满足上述背景与方图要求的前提下，按用户最新要求和本次认可效果图落实主体、构图、配色与细节；旧图标不限制新样式，并检查缩小后的清晰度。
Create fresh square app key art for our original sky rescue adventure. Show our own exact goggled female rescue pilot from reference 1, playful confident smile, glossy teal-green eyes, orange jacket, jaunty navy pilot cap and red-orange scarf, cinematic closeup dynamically reaching with her gloved hand down-left toward viewer in the foreground, her face and goggles very large, bursting through a few broken golden cage bars with a couple of gleaming fragments in corners, bright blue sky, creamy puffy cloud and warm gold rim light. Preserve soft premium sunlit painted animated feature style and clear confident silhouette. Strong punchy contrast of tangerine and azure, luminous joyful friendly atmosphere. Fill entire square bleed. No outline around canvas, absolutely NO text or UI.
```

### cover

源图 `exec-938cd4a3-4bb7-483f-b448-b7aa34fe2b8d.png`

```text
Compose a finished LANDSCAPE 16:9 cinematic key art promotional cover for our original painted sky rescue game, as high resolution as possible. Match the premium hand-painted animated family adventure style, expressive joyful pilot in orange with navy pilot cap, brass goggles, flowing scarf, shimmering turquoise ocean, brilliant cyan skies, golden sunlight and fluffy ivory cloud cliffs from our attached style and character references. The only visible writing anywhere should be the EXACT simplified Chinese title “打破笼子接住人” from attached title art in big glossy golden dimensional lettering on navy extrusion with ivory wing ornaments, split exactly “打破笼子” above “接住人”. Put this title on the upper LEFT quarter, not cropped, correct character count. Main focus is a spectacular airborne rescue at a sweeping diagonal. Show our large enthusiastic female pilot aboard an orange flying winged life raft on the RIGHT foreground, banking toward left, big green eyes and outstretched gloved hand reaching just about to catch a smaller parachuting teammate in a colorful yellow lifejacket in the center with an orange-ivory striped parachute, clearly anatomically separate; a brilliant glowing comet ball bursts an empty hanging brass birdcage overhead into golden fragments, small motion arcs, bright impact sparkles. Below through clouds some tropical islands, distant red lighthouse, coastline. All attention to sense of speed and emotional moment of rescue. Clear silhouette shapes read on mobile. No other text, no signs, no logo mark, no icon or badge, no UI, no borders, no watermark, no buttons.
```

### square

源图 `exec-f7c1b1a3-3ee1-4f07-b54d-f98f01e4c551.png`

```text
Recompose the supplied finished key visual into a high resolution SQUARE 1:1 square promotional video cover, no border, same original animated aerial rescue. Preserve exactly these characters, smiling expressions, palettes, gleaming brass cage breaking with a fireball, detailed orange winged rescue boat, blue ocean coast and lighthouse, five fingers on each hand. Use new square framing with the big hero pilot in right half banking diagonally through clouds on her round rescue craft, gloved hand reaching toward the smaller airborne parachutist on the left. Keep the two hands just about to meet, center them. The exact simplified Chinese title “打破笼子接住人” is large and fully visible on top left, same 4-character upper line and 3-character lower line, preserve the precise brush style, gold and cream lettering and winged star from the original. Render high quality cinematic animated illustration. No other text, no UI, no icon, no badges, no watermark.
```
