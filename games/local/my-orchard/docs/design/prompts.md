# 《我的果园》视觉与音频来源

## 本次使用的模型和声音

八只动物的基础网格、骨骼、贴图及动作来自 vinish.dev 的[猫](https://vinish.dev/free-3d-models/cats)与[犬](https://vinish.dev/free-3d-models/dogs)系列，按 [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/) 使用和改编。下列名称链接至对应的源模型。每个打包文件头保留原署名和源文件 SHA-256，玩家可在「设置 → 素材署名」查看。作者未参与本次改编或代言。

| 运行文件 | 模型 | 源 GLB 的 SHA-256 |
|---|---|---|
| paw0.bin | [Orange Tabby](https://vinish-models.pages.dev/cats/orange-tabby.glb) | `938b950708fe72e521524b0760951eefc0a0e032d64cb727931d3ab3e4bf8534` |
| paw1.bin | [Siamese](https://vinish-models.pages.dev/cats/siamese.glb) | `2d852ad90d720f16349cb015f63c4420e2702480ea7072f99ca30ce8e1f5c21c` |
| paw2.bin | [British Shorthair](https://vinish-models.pages.dev/cats/british-shorthair.glb) | `e197fdf9e4006f1b87f08a824c581128029158b70141f83a42fcf5a3f46e08f1` |
| paw3.bin | [Bengal](https://vinish-models.pages.dev/cats/bengal.glb) | `ad55a6fa581cdb991535620b185d2c7290dac0c8cbac065113a96c4dc2cfdaf1` |
| paw4.bin | [Corgi](https://vinish-models.pages.dev/dogs/corgi.glb) | `57c39774dce1ea35c0c7e96b831ec3d6127546dcc9b9210ce42d001c6bed1756` |
| paw5.bin | [Golden Retriever](https://vinish-models.pages.dev/dogs/golden-retriever.glb) | `443280ddbf67cbe673fc0064413c33a41ddb2876128d8c092fea8a0402047eb5` |
| paw6.bin | [Border Collie](https://vinish-models.pages.dev/dogs/border-collie.glb) | `ac4a07abc830d87adc1409c2367ffa5ca6af3d7987cb9b4da8ba07c0c7ecf161` |
| paw7.bin | [Siberian Husky](https://vinish-models.pages.dev/dogs/siberian-husky.glb) | `8ea0a93f5fded540f50d3e6aeb14645b60c2492b5dea0ba2f4d88e8e387d45db` |

用 Blender 5.2.1 离线处理，压缩骨骼权重与动画，保留步行、小跑、奔跑、坐下和叫声动作，重新整理耳形、眼睛、胡须、毛束与面部纹理。身体材质叠加细毛与法线，眼睑有单独的闭眼图集。运行时按每种体型计算坐姿、睡姿、呼吸、舔水距离、尾部摆动和抚摸反应。没有导入网页展示用的底座、摆件或人物。八张商店预览图截取自游戏内对应模型。

将上表源文件以链接中的文件名存到同一目录。在仓库根目录运行下列命令可重建骨骼包。游戏直接加载随包提供的素材，不要求玩家联网取模型或安装 Blender。

```sh
blender --background --factory-startup --python-exit-code 2 --python games/local/my-orchard/tools/pack-pets.py -- <GLB目录>
```

- 犬吠选用 [George vuf 1996](https://commons.wikimedia.org/wiki/File:George_vuf_1996.ogg)，公有领域。取两段叫声，降音量、裁切、调整淡入淡出后作为 bark 和 bark2。
- 猫叫选用 George Miquilena 的 [Maullido de gata hembra joven](https://commons.wikimedia.org/wiki/File:Maullido_de_gata_hembra_joven.ogg)，[CC0](https://creativecommons.org/publicdomain/zero/1.0/)。裁为短音效，调整电平。
- [sounds.mjs](../../sounds.mjs) 合成音乐、采摘咔哒声、入篮、脚步、喝水声、浇水与菜单声。背景曲循环 32 秒。点击声分四档，关闭音效对脚步和叫声也生效。录屏直接捕获 Web Audio 输出，未采集麦克风。
- 树形与植物观察参考 North Carolina State University Extension 的 [苹果](https://plants.ces.ncsu.edu/plants/malus-domestica/)、[桃](https://plants.ces.ncsu.edu/plants/prunus-persica/)、[甜橙](https://plants.ces.ncsu.edu/plants/citrus-x-sinensis/)、[梨](https://plants.ces.ncsu.edu/plants/pyrus-pyrifolia/)、[甜樱桃](https://plants.ces.ncsu.edu/plants/prunus-avium/)和[欧洲李](https://plants.ces.ncsu.edu/plants/prunus-domestica/)。花、叶、果的结构由程序生成并贴图，未取用这些页面的照片。为便于游玩，树高、果量和周期均做了取舍。两种隐藏树为虚构品种。

## 图像生成与打包

以下为内置 imagegen 的完整提示词。效果图与宣传插画不作实机证据。夜景参照同一片山谷的日景编辑，闭眼图集参照对应猫犬的睁眼图集编辑，方版宣传图以本轮横版为参考重新构图。使用 Sharp 打包纹理、排入图集并按交付尺寸重采样。远处天空与山景使用 sunrise 和 starlight，地表与屋舍用 terrain，叶、花、枝簇及果皮用 plants。fur 含面部与毛发素材及模型中授权的细节纹理。宠物身体与树枝使用真实三角网格，动画由骨骼、世界坐标和相机产生。2026-12-20 更新上架图标为整座果园的构图，重采样为 1024×1024 像素的上架图和 144×144 像素的启动图。早期未沿用的素材记录见[平面版档案](https://github.com/coffeeeeffoc/small-games/blob/acd97f13/games/local/my-orchard/docs/design/prompts.md)。

### 交互设计 · 果园与照料（design3）

```text
Square high quality game design board, perfectly flush 4 columns by 2 rows grid, exactly EIGHT equal extremely tall 1:2 portrait smartphone screenshots of one coherent Chinese immersive gardening game called “我的果园”, edge to edge, no phone borders, no outer padding, no labels between. The camera is inside a real 3D orchard at eye height, dreamy cinematic natural light, believable scale, PBR botanical realism, beautiful textured craggy tree bark, translucent jade green foliage with visible veins, tiny glinting fruit, grassy rolling valley, weathered wooden fence, small alpine farmhouse, distant blue mountains. NOT chibi, NO cartoon animals or cartoon trees. The interface is gentle rustic, functional, modest scale and mobile friendly, ivory and warm brown rounded wood buttons, small soft green controls, clean Chinese type. UIs do not dominate scenes.
Top left first screen home “我的果园” as elegant carved timber sign at top and green button “进果园” underneath at bottom. At eye level view of a few fruit trees and an adult realistically proportioned long-haired golden retriever running towards us in warm hazy morning light. Second screen free walk: small apple tree in the middle distance, bright meadow and dirt track, sky, grass, apple tree is only 42% of the screen height with correctly scaled small apples. Tiny avatar with coins top left, gear top right, joystick bottom left with compact basket and shop map buttons bottom. Third screen macro cherry picking inside tree: very close view of glossy red pairs of cherries growing on realistic slender stalks attached to real living branches, a mix of small unripe fruit, leaves and one small ladybug, minimal HUD with zoom/dezoom, rotate, pick and basket controls at edges. Fourth screen outdoors at NIGHT, much darker realistic BLACK night sky with pinprick stars, a sliver of moon, dark silhouette of orchard, small illuminated farmhouse windows, dimly visible grass and leaves, a corgi drinking from a bowl.
Bottom left fifth screen unified “商店” wooden/cream surface with five little tabs “种子 肥料 小猫 小狗 装扮” and an elegant 2x2 icon grid of four distinct realistic dog breeds, price small golden coin next to each, no cartoon. Sixth screen “果园地图” overhead mini plan of 12 by 10 grassy square plots with cute planted icons in several plots and one empty highlighted for planting, bottom green button “在这里种”. Seventh screen care tender young peach tree with pink spring blossom, fertiliser and watering can controls. Eighth screen first person close to a very lifelike panting happy adult red and white border collie with lifted tail curving around the player, a real brown tabby kitten on the side, small cream pet commands near bottom. Visual polish of a premium mobile 3D game, sensory and inviting. No ornamentation over fruit, no English.
```

### 交互设计 · 商店和菜单（menus3）

```text
Produce a square board with 4 columns by 2 rows edge to edge grid of exactly EIGHT equally sized 1:2 portrait game UI mockups. No phone frames, outer margins, titles or annotation. All are the same Chinese immersive 3D orchard game “我的果园”. Natural photographic fruit trees and sunlit grass and blue sky mountain valley visible behind gently rounded compact modal menus in warm ivory parchment and embossed walnut carved wood, deep brown rounded Chinese typography, soft dark green primary button. Subtle pressed flower details and a leaf sprig at the corner, lightly shaded ripe fruit, no childish toys or cartoon animals. Small round X button top right in each modal. Attractive high quality mobile game, very legible tactile icons.
Top row from left: 1. "果篮" a basket icon, three rows of luscious fruit and counts and coin values, large bottom green action “全部卖出”; 2. "卖出成功" some coins spinning and +120, two buttons “回果园” and “逛商店”; 3. “商店” five small tabs 种子/肥料/小猫/小狗/装扮 and 2 columns by 3 rows with 6 realistic fruit icons (apple peach orange pear cherry plum) seed cards and simple coin prices; 4. “暹罗猫” preview of a realistic active blue-eyed siamese cat standing outdoors in the grass, above a compact cream anchored panel with name and green buy button with coin 85.
Bottom row: 5. “手账” simple vertical list of 4 quests, icons, progress and reward side buttons; 6. “邀请好友” garden postcard with real orchard, avatar in straw hat, share and visit buttons; 7. “设置” softened night background with music and sound switches, day auto night selector and return to home button; 8. “果园做客” sunlit real orchard, first person in the tree grove seeing a branch with ripe red apples and a dog moving, a simple guest tag and a small return button “回家”, basket at bottom. The entire design elegant and functional with balanced whitespace, no english words, no watermarks.
```

### 山谷天穹 · 白天（day3）

```text
A real very wide WIDE LANDSCAPE PHOTOGRAPH in 3:1 aspect ratio, captured from ground height on the floor of an idyllic Alpine meadow valley in a sunny summer morning, vivid bright azure blue sky gradient with scattered wisps and soft white cumulus clouds occupies the UPPER 55% OF THE IMAGE, distant blue craggy mountains with slight snow on the peaks at y=55-64%, many layered forested softly rounded undulating hills at y=65-77%, distant rolling pastures, a few little rustic farmhouses at the foot of the hills with golden patches of warm sunlight and shadows between them, a deciduous tree grove in the distance at the edges. The bottom 20% of the image is a very open empty grassy meadow, completely horizontal grassy clearing at foot of mountains. There is NO foreground, no buildings or trees or paths in front. Left edge and right edge join seamlessly for a cylindrical game panorama. Photographically crisp fine details in the mountains and trees, dreamy luminous atmosphere and grazing sunlight from upper left just out of frame, inspired by a beautiful summer day in the Dolomites with glacial mountains staggered at different heights, natural colors and shadows. Wide angle 24mm, no text, no interface, no close ups, no tall trees, no typography, no humans, no nearby objects, a game skybox texture. LANDSCAPE.
```

### 沿用白天山形编辑 · 深夜（night3）

```text
Keep precisely this identical wide landscape panoramic view, match mountain silhouettes, horizon line and buildings exactly. Change the time from day to a really DARK moonlit midnight deep in the countryside. Only starlight and a faint hint of cool moonlit rim light from the right, almost pitch black night sky with a natural scattering of hundreds of tiny pinprick stars of varying brightness and a very small crisp white crescent moon a third of the way from the left, high over the mountains. No Milky Way or nebula, do not make the sky blue. No visible sunlight or daylight. Distant hills and trees are extremely dark silhouettes with darkest navy colors and faint silver edge highlights revealing their shapes, a handful of tiny dots of amber light from far distant farmhouse windows. Very dark nearly black foreground pasture meadow. Preserve photographic realism, natural restrained cool night exposure. No human, text, new building or foreground object. Same landscape aspect ratio.
```

### 树皮、草地与土壤材质（bark3）

```text
Four photoreal seamless top down TEXTURE MATERIALS in a perfect 2 by 2 square atlas for a beautiful realistic 3D fruit orchard game. Each quadrant is a DIFFERENT seamless texture. One square image, no border or padding or dividers or white grid. Each texture fills exactly a quarter of the square, orthographic scan with high-frequency detail, consistent size, ALBEDO ONLY, no highlights, no shadows, very even overcast diffuse daylight. TOP LEFT: luxurious dense short meadow grass close-up, a square meter of fresh green finely textured grass and occasional clover, no dirt or flowers, medium yellow-green with subtle variations between blades. TOP RIGHT: a seamless meter of natural dry warm brown light dirt footpath with occasional pebble, dry fragments and granular fine gravel and flecks of sand, no plants. BOTTOM LEFT: seamless vertical bark of an old fruit tree, macro closeup of shallow irregular cracks in warm darkish gray and chestnut bark with patchy lichen and natural slim vertical ridges running up and down. BOTTOM RIGHT: seamless warm pale medium brown weathered oak timber, subtle dark grain and knots, along vertical direction for a single fencepost's surface, no divisions or gaps between boards. Real material scans for physically based rendering. Absolutely flush 2x2 grid. No text.
```

### 六种叶片（leaves3）

```text
Transparent PNG sprite atlas of exactly SIX PHOTOREALISTIC different fruit-tree LEAVES, each an actual macro photographic detailed botanical specimen against transparency, viewed perfectly straight-on from above, isolated and clean, no background, no shadows. Wide landscape image 3 columns by 2 rows, each specimen precisely centered in its own equal cell, ALL leaves aligned VERTICALLY pointed end straight UP and short little petiole at BOTTOM, all scaled to SAME HEIGHT about 88% of their cell. Each fills most of its cell whilst NOT TOUCHING another. Vivid fresh medium green in diffuse bright daylight, sharp veins branching from mid ribs, slight color variation & translucent sunlit flecks, natural and detailed, well-defined serrated edges, no drop shadows, evenly lit albedo map for 3D rendering. TOP ROW from left: 1 apple leaf (broad, oval, delicately serrated margin) 2 peach leaf (very long slender pointed lanceolate blade with fine teeth), 3 sweet orange leaf (dark glossy saturated green, oval, waxy, nearly entire edges, little wing at stem). BOTTOM ROW: 1 Asian pear leaf (deep green broad ovate with a long pointed tip and fine serrations), 2 sweet cherry leaf (strongly toothed elliptical oblong, long pointed end, pronounced lateral veins with orangish short petiole), 3 european plum leaf (small egg-shaped dark leaf slightly wider at tip, rounded with a point, finely toothed). Exactly six leaves only. No additional leaves, no fruit and ABSOLUTELY no text, labels, borders or dividers. Scientific specimen photography, not painted.
```

### 六种花瓣（petals3）

```text
Transparent atlas of scientific close-up true photographic botanical specimens. WIDE landscape sheet in an exact 3 columns 2 rows equal grid, exactly SIX different individual isolated fruit tree flowers. NO leaves, no stems, no additional flowers, no shadows. Single flower in the middle of each equal cell filling 80% of each square. Each flower has FIVE petals, viewed face-on from directly above, natural lighting, tiny veins, stamen details, DSLR macro clear professional scans. TOP LEFT apple blossom, five broad slightly overlapping white petals with a pale pink blush at their outside tips, fine yellow stamens. TOP MIDDLE peach blossom, five luminous rich rose-pink petals and vivid red pink center with numerous golden stamens. TOP RIGHT sweet orange blossom, narrow elongated thick ivory petals in 5-pointed star formation and waxy yellow stamens. BOTTOM LEFT Asian pear blossom with 5 broad creamy white rounded petals and purple dark brown stamen tips around a chartreuse center. BOTTOM MIDDLE sweet cherry blossom, 5 soft white petals with slightly notched tips and pale green center with abundant long golden stamens. BOTTOM RIGHT plum blossom, 5 round white petals, many pronounced long thin stamens with golden anthers. Six total. Clean perfectly transparent PNG background, no text, equal spacing.
```

### 果皮（fruit3）

```text
A single wide 3:2 high resolution realistic seamless fruit SKIN TEXTURE ATLAS. Six consecutive square macro photographs of fruit SKIN from directly in front, EXACTLY three equal columns and two equal rows full bleed no gutters or gaps. No curvature at all, no sphere, no picture of whole fruits, no leaves. Every single pixel is a close up of a ripe fruit skin. PBR ALBEDO MAP for a realistic 3D rendering, fully flat ambient diffuse lighting, zero specular glare, seamless tileable, mostly midtones, no drop shadows or lights. TOP LEFT red apple skin, scarlet and crimson allover with fine soft vertical irregular ruby streaks and pinhead pale gold lenticels naturally scattered across it. TOP CENTER pink velvety peach fuzz skin with sunny pink and creamy peach yellow natural mottling. TOP RIGHT vivid tangerine orange dimpled sweet orange peel with sunken irregular pores. BOTTOM LEFT close up of yellowish light pear green, speckled tiny dark tan pinprick russet dots on fresh green Asian pear skin. BOTTOM CENTER deep lustrous ruby cherry skin with dark magenta red and bright red subtle mottling, tiny red spots. BOTTOM RIGHT purple blue European plum skin with a dusty violet natural waxy whitish hazy bloom on the violet background. Highly detailed even color coverage, exact grid, NO white and no dividers, no text.
```

### 远景枝叶（sprays3）

```text
An isolated PNG atlas of FOUR true photographic fruit tree foliage clusters on a transparent background. Four different lush compact roundish masses of foliage arranged in an exact TWO by TWO grid, no overlap. Each is like a ball of leaves on twigs, viewed from the side as a tiny section of the crown of a tree. Dense but with scattered tiny sky gaps between the MANY individually visible leaves, leaves overlap and are varied angles, sizes, and brightness. Each quadrant contains 25 to 45 leaves on short woody twigs, no fruit no flowers and no exposed main branch. Bright spring green leaf tips to jade and medium dark green shaded leaves within. Top left cluster of broad oval apple tree leaves with some warm lime young leaves, top right cluster of slender long lanceolate peach tree leaves, bottom left dense cluster of glossy shiny citrus deep green leaves, bottom right cluster of sharply serrated emerald sweet cherry leaves. Vary their shapes, but roughly spherical with very irregular natural edges and outer leaves sticking out, a sense of 3D volume throughout and natural dappled sunlight. Each cluster centered in its own square, filling 88% of the cell with clear empty margin. Ultra detailed photorealistic clip art, tangibly real fresh leaves. SQUARE, no watermarks or typography, no scene, no ground, no cast shadows, crisp clean transparent background.
```

### 草丛与野花（grass3）

```text
One square transparent PNG texture atlas of four realistic meadow wild grasses specimens on alpha. Perfect grid two by two, each in a separate equal quadrant, each view strictly side-on at GROUND LEVEL (not above), the thin grass blades emerge from a single thin horizontal baseline, scattered over width. TOP LEFT isolated verdant clump of fresh vibrant green wild meadow grass long irregular thin bent blades, a few tall golden seed heads, spreading left and right. TOP RIGHT short green wild blades with a handful of tiny yellow buttercups at varied heights and plentiful small ground clover. BOTTOM LEFT fresh tall summer meadow grass with five little white daisies with yellow centers and tiny white flowering sprigs among the bits of seed head, bending sideways. BOTTOM RIGHT delicate leafy stalks of lavender purple flowering wild lupins in green foliage. Each group of plants fills its square. Ultra-detailed lifelike outdoor photographic botanical vegetation cutouts with crisp edges, individual fine leaves, sunlit. No ground, no soil at all, absolutely no pots, no roots, no shadow, no other objects. Four evenly spaced and equal groups, not touching, fully transparent background. No watermark, no labels.
```

### 石屋墙面与屋顶（cabin3）

```text
Square material atlas for a lifelike stone farmhouse, four equal quarters arranged as a perfect 2x2 grid with no padding edges or gaps. Orthographic photoreal PBR albedo texture maps, crisp detail, even diffuse daylight, all four tiles an exact square, edge to edge no borders. TOP LEFT an old Alpine mountain cottage wall, small sand and warm gray irregular fieldstones and aging cream plaster mortar tightly stacked. TOP RIGHT repeating dark reddish-brown terracotta roof tiles of a rustic European cottage roof weathered and aged, from straight above, roughly 10 rows, seamless. BOTTOM LEFT a single front-on rustic brown barn door with vertical wooden planks iron latch and crossing braces, one complete door occupies the entire square. BOTTOM RIGHT a wall of aged cream lime wash warm stucco plaster mottled and perfectly seamless. Photographs of surfaces, NOT a picture of a house, no setting, no trees or objects, no words, no watermarks.
```

### 功能图标（ui3）

```text
A transparent PNG game icon atlas exactly 3 columns by 3 rows, equal square grid of 9 separate individual centered icons for a photoreal rustic orchard mobile game with tiny hints of hand-illustrated charm. Beautiful tactile miniature realistic painted photorealism, soft upper-left light, crisp edges. Items isolated directly on FULL TRANSPARENCY with no shadows on the ground and absolutely no square tiles behind them, 17% margin in each cell, all icons same scale filled centered, clean silhouette. No words or numbers anywhere. Top left open wooden tiny market stall with gorgeous coral red and ivory striped awning and basket of tomatoes; top middle folded colorful illustrated paper map with little green fields a pale road and red location pin; top right charming deep lake-green galvanized garden watering can with warm brass spout. Middle left cream burlap standing garden fertilizer sack with dirt and large vivid green leaf emblem; middle center bigger vibrant olive colored fertilizer pouch with white flower and orange fruit insignia, rich brown soil; middle right small honey brown leather bound field journal book with leaf and page marker. Bottom left brass and dark leather magnifying glass over a small crimson cherry, bottom center little terracotta brown paw print in relief with silhouette four toes and a large pad, bottom right a worn old wooden seedling planting spade with a fresh young sapling. Exactly 9 icons in this order. No extra objects, no text or labels. SQUARE 1:1 image.
```

### 纸张（paper3）

```text
Portrait rectangular 3:4 blank mobile game menu panel, isolated on fully transparent background. A high-quality crafted ivory warm paper rectangle with rounded corners and delicate embossed double golden-tan fine rim, filling 96% of the image. The very center and all the main area are COMPLETELY EMPTY for overlaying content in a game. Warm subtle creamy parchment texture with very faint fibers, gentle edge shadows and natural softness. A few very small decorative pink pressed apple blossoms with two little green leaves nestled on the extreme bottom left and top right corners, confined to the outer 7% along the edges. Tactile and elegant, a gentle sunlit orchard aesthetic, hand drawn realism, bright cream in the center. Symmetric front view, orthographic. ABSOLUTELY NO text lettering watermark title icons header ribbon wood tabs buttons or UI. Just one clean blank golden edged cream paper panel, straight upright, no other objects.
```

### 猫面部纹理（catFaces）

```text
Square professional wildlife photography contact sheet, two by two equal square tiles with zero gaps or borders. Four different actual living, healthy adult domestic cats. Each quadrant MUST show the direct straight-on front elevation of the head of a different adult cat. Very photoreal fine individual natural hairs, soft subcutaneous features, small soft wild animal noses, luminous detailed eyes with roundish natural pupils and subtle reflections. Upper left: ginger mackerel tabby with very clear traditional dark orange M and stripes on forehead, amber green eyes and white chin. Upper right: seal point Siamese, deep brown facial mask and black ears, blue eyes, cream neck. Lower left: blue British Shorthair, charcoal slate silver gray plush fur, chubby broad round cheeks, vivid orange copper eyes, small gray nose. Lower right: golden brown Bengal cat with dark black rosette spots and forehead tabby M, pale muzzle, bright light green eyes and black eyeliner. Same pose, framing and scale throughout. Each cat looks directly straight at the lens with head perfectly level, absolutely symmetrical orientation, both eyes in a horizontal line, mouth closed. Very long 400mm telephoto lens. Flat uniform diffuse natural studio lighting with no shadows, charcoal gray background. Each face fills about 75 percent of its square's width. Include both whole ears fully within each square and only the upper neck below. Keep eye lines around half way down each square. No cut ears. No collars, no clothing, no bodies or paws, no props, no background objects, no text anywhere, no lines. Real animals, NOT an illustration nor 3D render. Highly intricate sharp 8K animal fur photography for texture study.
```

### 犬面部纹理（dogFaces）

```text
Square professional animal photography contact sheet, two by two equal square tiles with zero gaps or borders. Four different actual living domestic adult dogs. Each quadrant MUST show the direct straight-on front elevation of the head and upper neck of a different joyful adult dog with mouth gently open and pink tongue hanging out a little, with realistic black wet nose and glossy lively natural eyes showing subtle reflections. Upper left: fox-orange and white Pembroke Welsh Corgi with bright dark brown happy eyes, clear white stripe centered on the forehead continuing to white muzzle and white chest, upright wide ears. Upper right: Golden Retriever with soft golden blond coat, floppy golden ears, deep brown eyes, realistic cream muzzle, flowing golden ruff. Lower left: long hair Border Collie with black fur and a white narrow blaze between the brown eyes, white muzzle, white ruff, black semi-prick ears. Lower right: Siberian Husky, gray wolf fur at sides, white blaze and white muzzle, white cheeks, black cap, pale blue eyes, erect pointed ears. Same pose framing and scale throughout. Each dog is looking at the lens straight on, perfectly level head, no tilts, both eyes in a horizontal line, nose perfectly centered, ears visible and uncut, big cute fluffy natural cheek fur, absolutely symmetrical orientation. Long 400mm telephoto lens with no perspective distortion. Flat soft uniform diffuse natural studio lighting with no shadows, charcoal gray background. Each head fills about 70 percent of its square's width and 80 percent height. Show both whole ears and only the upper neck below, eye line around half way down each tile. No collars, no clothing, no bodies or paws, no props, no background objects, no text anywhere, no lines. Real animals, NOT an illustration nor 3D render. Highly intricate sharp animal photography, 8K individual fur detail, consistent for texture study.
```

### 毛发细节（hairTiles）

```text
A square high resolution tileable grayscale animal coat TEXTURE ATLAS for 3D rendering. Four different material samples in a perfectly regular 2 by 2 layout with no gaps and no borders. Each quadrant is a flat, filled, seamlessly repeating fur texture that extends to the edges of that tile, neutral silver white gray, no color. Each tile is in focus showing thousands of individual very fine detailed hairs. TOP LEFT: short sleek domestic CAT hair close up, mostly combed downwards with natural subtle tiny clumps and whorls. TOP RIGHT: medium length straight dense smooth puppy hair combed vertically down with subtle movement left and right, several thousand overlapping slender soft hairs. BOTTOM LEFT: thick medium length rough guard hairs of a dog's neck running vertically DOWN the image in delicate small spiked wisps. BOTTOM RIGHT: quite long wavy soft silky canine GOLDEN RETRIEVER hair, combed loosely down, gentle locks and very fine hairs. Each represents about 22cm of animal coat fully covered in fur viewed orthographically straight on perpendicular to flat animal skin, no skin visible. Uniform light neutral gray value overall, soft shading of individual hair strands, ambient evenly lit, without directional lighting. PBR diffuse texture, no text, no borders, no margins, no objects, no shapes of any animals, only natural photographic fur surface from edge to edge.
```

### 编辑猫面部图集 · 闭眼（shutCat）

```text
Edit this photographic four-tile cat texture atlas, keeping every face precisely at its identical size, orientation, location and crop, matching the exact original image aspect ratio and quadrants. Make this ONE change: all four real living cats have their eyelids completely closed peacefully as if napping. Show natural softly curved fine dark lines where upper and lower eyelids meet, with relaxed sleeping facial muscles and fine realistic coat texture. No pupils, no eyeshine. Do not change anything else about these same cats. Same fur markings, nose, whiskers, ears, light, head positions, symmetric front view and dark gray backgrounds. No text.
```

### 编辑犬面部图集 · 闭眼（shutDog）

```text
Edit this photographic four-tile dog atlas for 3D texture painting. Keep each face precisely at its original size, orientation, locations and crop. Preserve the exact square image aspect ratio, identical quadrants. Make this ONE change: all four real dogs have their eyelids completely closed peacefully as if dozing in the sun. Show natural softly curved dark fine lines where upper and lower eyelids meet, relaxed sleeping facial muscles and detailed realistic coat hair. No visible eyes, no pupils, no eyeshine. Do not change anything else about these same individual dogs. Preserve the natural fur markings, nose, ears, mouth, angle, light, head positions, symmetric front views and charcoal gray backgrounds. No text.
```

### 上架与启动图标（2026-12-20）

```text
为原创治愈田园模拟游戏《我的果园》制作全新的 TapTap 上架图标。方图 · 不低于 512×512 px · JPG/PNG；建议输出 1024×1024 PNG。不得使用白底、黑底或透明底，不自行切圆角。主体是整座温暖、可散步的果园，明晰展示一个舒适的果园空间：略微俯瞰、宽角度的三维田园视角，数棵冠幅饱满的苹果与桃树沿小径排列，枝叶间点缀少量较小红果，远处有绿色山谷和温暖的木质茅草小屋，前景为一段木栅栏和向果园内部延伸的曲折土路、少量野花。晴天蓝空、明亮暖阳，绿叶与草地有清晰层次，具有自然写实的精致 3D 游戏宣传插画风格，柔和可亲、令人想走进画里。中部几棵果树、弯曲路径、小屋组成清晰的大形体与景深，构图紧凑有辨识度，在 64x64 或 144x144 缩略图中能读出果园的空间环境。饱和但自然的翠绿色、天蓝、暖木色，适量苹果红作为点缀。果实仅作为树上的小尺度细节，避免水果大特写、巨型苹果、篮子中水果、巨型动物、界面元素、文字、任何标志以及水印。完整无边框方形背景，画面覆盖四角，平台负责裁切圆角。高清游戏 App icon quality。
```

### 横版封面（promo3）

```text
Wide landscape 16:9 full-bleed 3D orchard mini-game cover art, 1920x1080 or larger, for Chinese game. One coherent meticulously composed illustration, not a screenshot. Write ONLY the exact title "我的果园" in one horizontal row at upper center on a patch of sky. Precisely these four Chinese characters 我 的 果 园, large beautifully legible bold hand-lettered warm cream brush strokes with deep forest green cast shadow and one tiny leaf accent. Keep generous breathing room on all four sides of letters. No other marks, no platform icon, no badge, no button, no logo besides title, no other text.
Inside a tranquil green mountain valley fruit orchard on a bright late spring morning. Layered soft blue mountain ridges and puffy white clouds behind a little rustic stone cottage with a terracotta roof, a wooden split rail fence, receding rows of small real orchard trees and a sunlit winding path through grass with scattered tiny yellow flowers. In the left foreground a low diagonally arching apple branch with rich small leaves and three large jewel-red sunlit ripe apples close to the viewer, one a little lower and about to be picked; a tiny ladybug. On right in the grass a happy young golden retriever bounding toward the viewer mouth open with pink tongue, fluffy floppy ears and realistic natural proportions, near it a friendly much smaller orange striped tabby cat with a raised tail looking up at an apple. No collars. All four paws grounded, normal canine and feline anatomy. A cozy, natural, playful image of the actual gameplay of looking closely at fruit and keeping a dog and cat in an orchard. Calm soft slightly dreamy textured 3D game key illustration grounded in believable nature, warm backlighting, clear blue sky in middle, fresh yellow green leaves and ochre earth, little sparkles of life in sun motes, friendly tonal depth, matte detailed animals with natural facial structure. Not hyperreal or cinematic, not plastic toys, no characters with exaggerated eyes, no people. Keep subject and title clear of the edges; full rectangular bleed.
```

### 横版封面重构 · 方版（cover3）

```text
Recompose the attached 16:9 game key art as a 1:1 SQUARE cover with the very same focal subjects and scene. Full bleed square game poster at least 1440 × 1440 for a portrait gameplay movie cover. Specifically keep exactly the same four large legible title characters "我的果园" with the small leaf, cream calligraphy and dark green shadow in the upper center against clear blue sky, NO other letters, text, icons or logos. Keep the friendly realistic full-size golden retriever with fluffy long golden fur, his open smile, no collar and the small orange tabby cat with tail up interested in the hanging apple, place them closer together, both full bodies clearly visible including legs. On left foreground keep three crisp shiny red apples with green leaves and tiny ladybug hanging from the slanting branch close to the viewer. Keep the sunny green grassy meadow, fruit tree rows, same wood fence by the cottage on the right, blue mountain ridges and little yellow spring flowers. Natural plausible anatomy and gentle shadows as in original. Reframe and adjust the objects to fill a beautiful square without cutting off title, fruit, animal faces or paws. Normal rectangular corners.
```

## 沿用的标题、角色装扮、道具与木牌原始提示词

### logo

ONE premium isolated wide horizontal fantasy game title logo reading exactly four Chinese characters "我的果园" in one row. A solid carved warm oak wood sign with beveled edges, very bold raised chunky ivory cream playful Chinese lettering highlighted pale yellow and deep chocolate brown 3d shadows. A few apples, green leaves and small white blossoms adorn upper corners. Charming polished high-end animated film 3D rendering with beautiful realistic natural textures bright sunshine. Horizontal 2.5:1 aspect ratio, transparent background. Clear legible. No other text, no ropes.

### farmers

A production game sprite sheet of four separate bust portraits of the same lovable smiling young woman farmer in four different outfits. Square canvas EXACT grid 2 by 2 cells, one per quarter centered separately on transparent background. Generous gap between faces, no overlap. Round cheeks, shiny dark brown eyes short wavy brown hair. Richly detailed painted 3D high-end animated movie style, chibi adorable proportions, warm sunshine, lush color. Top left: gardener with straw hat decorated with daisy and green dungarees. Top right: pink rabbit ear hoodie with a strawberry. Bottom left: cinnamon cat-eared adorable ginger orange cat hoodie with cream fluff. Bottom right: royal blue starry wizard hat with golden crescent and cloak. Leave edges clear. NO circle background NO frame NO text.

### items

Create an exact 4x4 production sprite sheet, SQUARE canvas, 16 SEPARATE isolated colorful painted icons, one object centered in each equal square grid cell, spaced evenly in four straight rows of 4. Consistent scale occupies 77% of cell, transparent gutters. High-end cozy fairy-tale farming game art, lush softly realistic 3D handpainted rendering, joyful colors, warm upper left rimlight, tactile detailed material, clear shapes, polished highlights, deep ambient occlusion, saturated colors. Each fruit plump with a leaf. NO shadows beneath, NO text, no tile borders, transparent background. Row ONE: a shiny ruby red APPLE with leaf; a plump pink peach; a bright golden orange; a green pear. Row TWO: pair red cherries; round purple plum; magical glowing ice blue crystal apple; star shaped gold starfruit. Row THREE: empty open low wide woven wicker basket with red gingham napkin and no handle; a gold star coin; green seedling sprouting from brown soil; red gift box gold ribbon. Row FOUR: cute tiny farmhouse with red roof; love letter envelope with heart; a wooden gear; a red apple inside a little burlap seed sack. Important regular grid, exactly 4 objects on every row, no touching, transparent background.

### plank

Transparent background, a single blank wooden sign asset with generous empty warm cinnamon brown plank space across the center for future text. Very wide, low, horizontal wooden sign, 4 to 1 silhouette, landscape canvas, front facing, one thick polished oak slab with rounded uneven corners and beveled warm golden brown edges, honey highlights and fine subtle wood grain, decorated ONLY at both ends with a few bright green orchard leaves and tiny white apple blossoms and little brass rivet. Center 75% clean, flat smooth continuous moderately dark brown. Incredibly charming polished handpainted stylized high-end 3D cozy farming game menu. No text, letters, icons, rope, posts, nothing else. Isolated.

## 地区远景与旧版禽畜、骑乘插画

地区远景继续使用。下方旧版禽畜与骑乘图仅保留生成记录，两个运行资源已从工程移除。

八个地区的原创远景分别压在两张四行图集中。只采样地平线附近，保留动态云层、光照与天气。杭州的五层塔参考[杭州城研中心的雷峰塔介绍](https://m.thepaper.cn/baijiahao_6867916)，开罗的枣椰参考[联合国粮农组织的树形资料](https://www.fao.org/4/y4360e/y4360e05.htm)。地标和城市轮廓是游戏美术演绎。近景枣椰、茅草、鱼虾使用程序网格。新增三款伙伴沿用上文骨骼来源，按绑定坐标生成毛色，头像由实际模型渲染。

下列四张图均由本轮内置图像生成工具生成。远景按 JPEG 打包，牧场使用两种姿态的透明图集。骑乘毛发和背部材质保留透明通道，缩放至 864×576 贴在弧形颈背网格。原始提示如下。

### horizonA.jpg

```text
Create a single original game asset, a PHOTOREAL cinematic matte painting panoramic texture atlas, LANDSCAPE 3:2 image. Four SEPARATE equally tall full-width horizontal panoramas stacked directly on top of each other from top to bottom, edge to edge, EXACTLY FOUR rows each occupying 25 percent of the canvas height. Absolutely no spacing, borders, captions, text or lettering anywhere. Every landscape is an extremely wide establishing shot, realistic camera photography from standing above a rural orchard looking at distant landmarks across open space, intricate details, very crisp. In EACH strip: clear pale powder blue daylight sky occupies top third, a few tiny white clouds, no sun. Distinctive city landmark situated around 34% of strip width from left edge, tall but with plenty of room above it. Far rolling treeline stretching to both edges, distinctive architecture and landscape across the whole width. Bottom 16% of each strip low grass or distant shrubs. No tall foreground, people or animals. Continuous luminous summer daylight and natural colors across all four. No filters. Exact contents of the four strips, top to bottom:
1) Hangzhou's beautiful West Lake. Distinct five-story octagonal Leifeng Pagoda on the wooded hill at left third with five wide upturned grey eaves, red pillars, golden spire, willow trees and lakeside traditional houses, tranquil lake, layers of soft misty forested hills.
2) Sapporo Japan's red-star historic white wooden clock tower with a red roof nestled among birch and spruce trees, low town buildings and vast rugged blue mountain peaks capped with snow in the distance.
3) Provence in Southern France, warm fields of purple lavender and olive trees, stone farmhouses with terracotta roofs, tall Italian cypresses around a rustic French stone windmill with four wooden sails at left third, gentle warm limestone foothills.
4) Egypt, at the Giza edge of Cairo. Beautiful golden desert with majestic three pyramids, hazy ochre dunes, scattered low sandstone homes on right, green Nile oasis in the bottom with an irregular grove of finely detailed date palms. No mountains.
```

### horizonB.jpg

```text
Create a single original game asset, a PHOTOREAL cinematic matte painting panoramic texture atlas, LANDSCAPE 3:2 image. Four SEPARATE equally tall full-width horizontal panoramas stacked directly on top of each other from top to bottom, edge to edge, EXACTLY FOUR rows each occupying 25 percent of the canvas height. Absolutely no spacing, borders, captions, text or lettering anywhere. Every landscape is an extremely wide establishing shot, realistic camera photography from standing above a rural orchard looking at distant landmarks across open space, intricate details, very crisp. In EACH strip: clear pale powder blue daylight sky occupies top third, a few tiny white clouds, no sun. Distinctive city landmark situated around 34% of strip width from left edge, tall but with plenty of room above it. Far rolling treeline stretching to both edges, distinctive architecture and landscape across the whole width. Bottom 16% of each strip low grass or distant shrubs. No tall foreground, people or animals. Continuous luminous summer daylight and natural colors across all four. No filters. Exact contents of the four strips, top to bottom:
1) Vancouver British Columbia, skyline of glass highrises around the distinctive slender Vancouver Lookout with its disk observation deck. Distant rugged green and granite North Shore Mountains, Douglas fir trees, calm ocean inlet in front.
2) Sydney Australia seen from the harbour. Famous white sail-shell Sydney Opera House prominently at left third. Harbour Bridge, realistic skyscraper skyline across blue water, gum trees, blue jacaranda blossoms at edges.
3) Singapore skyline. Three slender modern towers topped with a horizontal boat-shaped skypark of Marina Bay Sands at left third, other skyscrapers and distant metal supertrees, emerald rainforest, palm canopy.
4) Kyoto Japan hillside with distant traditional five-story wooden Japanese pagoda rising above dark tiled roofs, a bright red torii gate and red orange maple trees at left third. Misty forested green ridgelines, little winding river.
```

### livestock.png

```text
Photorealistic transparent PNG livestock sprite atlas for a 3D farming simulation, one square texture. Strict uniform GRID 2 columns and 5 rows on a fully TRANSPARENT background, exactly ten separate individual whole-body animals in total. Each animal entirely contained inside its assigned cell with ample clear space all around, all hooves and feet visible standing on the same baseline of its cell, no ground, no shadows, no lettering, no grid lines, no boxes. Farm animals in natural daylight with realistic detailed fur, hair and feathers. True side view all facing LEFT, horizontal bodies. Use about 82 percent of each cell height. Each row must be exactly 20 percent of canvas height. Every left column animal standing with head up, every right column SAME animal head lowered grazing/pecking.
Row 1: two views of the same realistic healthy golden-brown hen, tiny red comb.
Row 2: two views of the same pure white Pekin farm duck with orange bill and orange webbed feet.
Row 3: two views of the same fluffy ivory white wool sheep with tan face, short tail, dark hooves.
Row 4: two views of the same large black and white Holstein Friesian dairy cow, visible pink udder, slender tail.
Row 5: two views of the same graceful chestnut horse with a dark flowing mane and tail, no saddle.
Clean silhouette. Perfectly uniform aligned two columns, five rows, exactly 10 full subjects. No elements except these animals.
```

### riding.png

```text
Create an original transparent game material atlas of THREE exceptionally realistic rider point-of-view animal necks, precisely in THREE EQUAL COLUMNS side by side, wide landscape canvas, 3:2. The camera is ABOVE and BEHIND, ON animal's back looking forward along neck, as seen through rider's eyes on horseback. All are facing directly AWAY from viewer. ONLY rear view of backs of heads ears and upper necks from elevated riding perspective, all centered, no ground or riders or legs or faces or eyes. Natural photographic fur, balanced diffuse outdoor light, no dramatic shadows. Each neck widens down towards lower edge and MUST extend completely to bottom image edge, becoming broad at bottom. Space above ears, thin transparent gap between subjects. Transparent PNG alpha. No labels, no other scenery, no frame, no dividers.
LEFT third: Behind the short thick curly ivory WOOL neck of a small sheep with soft horizontal tan floppy ears and cream fleecy crown, seen from above on its back. No horns.
MIDDLE third: Behind the black and white piebald neck and head of a hornless Holstein dairy COW, black ears pointing out to the side, small tuft of cream hair on crown.
RIGHT third: Behind a beautiful chestnut riding HORSE, rich brown with a long silky dark brown mane flowing down the center of neck and two upright alert ears, slim leather bridle behind ears. No braid.
All three head tops strictly BELOW the top canvas edge, the shoulders fill the depth down to the bottom of the frame. Match sizes across three columns, ALL THREE have backs of heads towards us and are looking straight away from us, like three separate riding POV shots.
```

## 西门牧场、鱼塘与田园小屋

[鸡鸭及幼禽](https://vinish.dev/free-3d-models/chickens-ducks-and-geese)、[绵羊和奶牛](https://vinish.dev/free-3d-models/farm-animals)、[马](https://vinish.dev/free-3d-models/horses)的网格、骨架和动作由 vinish.dev 创作，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 授权。作者未参与本次改编或代言。资源头、游戏内素材署名与下表保留来源。

| 运行文件  | 原模型                                                                                |  顶点 | 三角面 | 关节 | 原始 GLB 的 SHA-256                                                |
| --------- | ------------------------------------------------------------------------------------- | ----: | -----: | ---: | ------------------------------------------------------------------ |
| herd0.bin | [Hen](https://vinish-models.pages.dev/chickens-ducks-and-geese/hen.glb)               | 13022 |  18684 |   53 | `43e2ab8fabfea42a30666a639faca648e4a9748d5025ed193c654f36184b2a6f` |
| herd1.bin | [Pekin Duck](https://vinish-models.pages.dev/chickens-ducks-and-geese/pekin-duck.glb) | 12513 |  17949 |   53 | `35f714ab970cd7e7e581515c627fac405d583e2f54d8d0bd6090f62f73cef7cb` |
| herd2.bin | [Sheep](https://vinish-models.pages.dev/farm-animals/sheep.glb)                       | 10304 |  19570 |   32 | `8ab9fa3a49931e5f99899c0e413cc1788b8d9044f49d1442b97c66692133ab1d` |
| herd3.bin | [Dairy Cow](https://vinish-models.pages.dev/farm-animals/dairy-cow.glb)               | 11320 |  21368 |   32 | `8a8966028a33e4a687327c2b42c1966c0c33f519a18c77a8d534a718d6d704dd` |
| herd4.bin | [Bay Horse](https://vinish-models.pages.dev/horses/bay-horse.glb)                     | 15735 |  28709 |   32 | `85615b21bd84c26502be1f3350a0e5026d114851a7b16065bb37be489651b54f` |
| herd5.bin | [Chick](https://vinish-models.pages.dev/chickens-ducks-and-geese/chick.glb)           |  4826 |   5740 |   52 | `d1e5923d4b5590929afc03bd0a051d07c58a3d883f434f7865bccdf956354f83` |
| herd6.bin | [Duckling](https://vinish-models.pages.dev/chickens-ducks-and-geese/duckling.glb)     |  4843 |   5740 |   52 | `8f2940128938ed7fbe6747c0a9adfd12ea7b3c489650790fcc4fe7c8a8804e72` |

以表中英文文件名放在同一个目录，在游戏目录运行 `blender --background --factory-startup --python tools/pack-herd.py -- <GLB目录>`。使用本地 Blender 和 NumPy。调整体型、网格精度、毛色与眼睛的顶点数据，采样局部骨骼姿态和蒙皮权重。运行文件不内嵌图像。禽类采用待机、行走、啄食和呼唤，其他牲畜采用待机、行走、小跑和吃草。打包的奔跑片段保留备用。饮水姿势根据水位求解颈部骨链，运动时按每种动物实际行程推进步态。骑手躯干、马具、木舟、池塘和室内陈设由本游戏程序建模。近景增加随骨骼运动的鬃毛、羽片和羊毛。木船有连续船壳、舷板、肋骨、座板、桨架与系缆。岸线在同一水位上连接浅滩、水草和碎石。

### 第一人称双手

使用 [WebXR Input Profiles 手部资源](https://github.com/immersive-web/webxr-input-profiles/blob/main/packages/assets/README.md) 的 `@webxr-input-profiles/assets@1.0.20` 中 `dist/profiles/generic-hand/right.glb`，源文件 SHA-256 为 `291790c14f7f88a7f9bd35330c47392ed8e8d395ae6728f4bb7089f1bc1f2b96`。版权归 Amazon（2019），[MIT 许可](../../tools/hand-LICENSE.md)随运行时文件保留。

在游戏目录安装好 NumPy 和 SciPy 后，运行 `python tools/pack-hand.py <right.glb 的路径>`。脚本将手部的 25 个关节调整为握桨、捧食和松手三种姿势，烘焙到 `creator/art/hand.bin`。运行时镜像得到另一只手，按木柄和腕骨位置求解双臂。撒食时从掌心抛出颗粒，再恢复握桨。

两首短曲《柳下琴声》《溪边竹笛》，均由 [合成脚本](../../tools/cabin-music.py) 制作。用带 NumPy 的 Python 和 FFmpeg 在本地运行。蹄声与木桨水声由 [声音脚本](../../sounds.mjs) 合成。音乐不会写入玩家存档或日记。

### 西门田园构图目标

[设计稿](meadow-study.jpg) 只供构图参考。实际画面见[实拍记录](README.md)。

```text
A preproduction game art direction sheet for an original Chinese mobile 3D orchard game. FOUR equal tall portrait phone game viewport mockups side by side from edge to edge, no device frames, no branding or captions. Full height 9:19 narrow views. Consistent polished naturalistic real time 3D rural landscape with realistic animals and foliage, sunny green hillside orchard valley beneath fluffy clouds. Calm uncluttered, player’s-eye perspective, warm fresh light and dappled shading, attainable fine details. Each viewport has sparse integrated mobile touch UI, short white Simplified Chinese words on small dark green translucent rounded pills around periphery, thin pale rim. Small semi-transparent circular joystick at lower left.
First left viewport, walk inside the paddock, animal-height perspective, richly modeled brown hen and white duck near feet, beyond them a Holstein cow and sheep grazing, low wooden rail fences, scattered natural shrubs and trees, timber shade shelter with drinking trough, small wildflowers. Top left 回园 top right 鱼塘. No store interface.
Second viewport, first-person on a small old wooden rowboat, two oars and the bow at bottom of frame. Red and white koi visible under blue-green gently rippling water, lily pads, clusters of reeds and pond stones, willows and white ducks and orchard on shore. Single action 靠岸.
Third viewport, riding through the same orchard looking from just above and behind detailed full body of a farmer in a round straw hat, light warm shirt and indigo dungarees, riding a realistic chestnut horse in a leather saddle on a path among fruit trees. Small pill 第一人称 at upper right. Show the whole horse down to the hooves.
Fourth viewport, first person inside a cosy thatched cottage. Timber floor, sloping roof with wooden rafters, warm plaster textured walls, wooden bed with folded blanket, glowing bedside lamp, wooden writing desk and an open diary. Sunlight pours in through rectangular windows onto floor, can see fruit trees outside. Small touch buttons 躺下 日记.
The scenes are the focus, real perspective and quiet atmosphere. No currency or meters.
```

### 侧边栏图标

由内置图像工具按下列提示生成透明图集。分离六枚图标，保留透明通道，缩小至 80×80。运行资源为 almanac、barn、koi、hut、cup、sign。

```text
Original cozy Chinese countryside mobile orchard game inventory icons, sprite sheet with TRANSPARENT BACKGROUND for game developer. Landscape 3:2 image with EXACTLY SIX separated floating icons on an invisible perfectly aligned 3 column by 2 row grid. Individual icons centered at x=1/6, 1/2 and 5/6 width, y=1/4 and 3/4 height. Each icon fits inside a square cell and fills 76 percent of cell width, all same apparent size. No objects touch, generously spaced. A crisp premium naturalistic storybook illustration style, rich vibrant hand-painted color and dark warm brown contour outlines, warm sunlight from upper left and volume. Very readable silhouettes at tiny sizes. No text, no letters, no symbols on buildings, no numbers, no logos, no buttons, no background, no panel or border, no shadow outside the objects. Upper row, left to right: (1) a single open cream-colored illustrated botanical encyclopedia, with green covers, pages illustrated with an apple and a leaf. (2) A small red wooden American barn with crossed white door, straw bale in front, NO animals. (3) An oval of bright turquoise pond with two cattails and a red-white koi fish viewed from above. Lower row: (4) a little rustic straw-thatched cottage, honey brown thick thatched roof, one round lit golden window and timber front with wildflowers. (5) a gold championship cup trophy with a red ribbon. (6) A simple wooden leftward return arrow signpost on grass, NO text or other markings. No decorative elements outside each symbol, clean contours, isolated objects with well defined silhouette.
```


## 2026-12-25 · 新品种及背包、钢笔

内置 imagegen 生成 1024×1536 透明图集，以透明间距拆为 24 个独立图标，先输出 160 像素母版，交付为 128×128 调色板 PNG，保留 alpha，见 [fruit8 至 fruit29、satchel 和 pen](../../creator/art/)。

A single production inventory sprite sheet for a high-quality realistic pastoral game. Vertical 2:3 aspect portrait PNG with real transparent background. EXACTLY four equally spaced columns and six equally spaced rows, total 24 separate objects, in this precise order. Each slot is an invisible equal square. Each object fits within the central 75 percent of its square, with plenty of transparent empty gutter around it. Render each in warm botanical naturalistic gouache with crisp edges and soft dimensional shading, fine glints of afternoon sunlight from the upper left, rich color, visible rind details. A tiny leaf and short stem on each fruit. Only whole fruits, no cut halves. The items must look unmistakably different at small size.
ROW ONE from left to right: bright yellow pointed lemon; a sprig of three small oval orange kumquats; one pale golden green pear shaped pomelo; a round vivid green lime.
ROW TWO: orange blush apricot; large golden yellow peach with crease; glowing orange flattened persimmon with prominent green calyx; ruby red pomegranate with spiked crown.
ROW THREE: pink red bumpy lychees on a twig; light tan round longans on a twig; two deep wine red spiky round Chinese bayberries; golden oval loquats on a stem.
ROW FOUR: curved golden mango with red blush; pale speckled pear shaped green guava; a whole ripe yellow five ridged starfruit tilted diagonally; red bell shaped wax apple.
ROW FIVE: dark green pebbled avocado; teardrop shaped purple fig; a drooping purple black mulberry; red brown shiny oval jujubes.
ROW SIX: single vivid red rambutan with curly soft spines; purple mangosteen with thick green sepals; one cute gardener's warm cognac leather backpack with flap and brass buckles, sprouting green leaves from side pocket; one elegant dark teal fountain pen with shiny gold nib pointing down left, diagonally angled up right.
All items separate, unboxed, centered on exact grid, no labels, no frames, no text, no lines, no backdrop, no cast shadows or white outlines, no ground plane. Leave transparent margins on all sides.

- 信箱图标 `creator/art/mailbox.png` 使用内置 ImageGen 原创。提示要点为透明底单体、三分之四视角的乡村红色拱顶搪瓷信箱，打开的箱门、米白信封和蜡封、苹果花与绿叶、黄铜铆钉和短木托，无文字或方形底板，缩至 40 像素可读。

## 2026-12-26 · 果园与木屋声音

使用 Sound 生成两段原创无歌词器乐及三段虫声素材，未引入第三方曲库或现成录音。树下的尼龙弦吉他与单簧管（canopy），轻盈的毡钢琴小圆舞曲（orchard-waltz）。轻风中的稀疏虫鸣（crickets）、草地夜色的蟋蟀（meadow-night）与树间高低交替的鸣声（chirrup）。用 FFmpeg 做电平调整、柔和起落和 MP3 编码，配乐 80 kb/s 双声道，虫声 48 kb/s 单声道。实际轮换见 [Soundscape.ts](../../creator/Soundscape.ts)。

## 2027-01-02 · 动物、木工台和庭院

动物沿用现有模型、骨骼、贴图和许可。[pack-pets.py](../../tools/pack-pets.py) 的 `mend_paws` 在金毛脚趾和脚背的细缝间补了 90 个三角面。保留脚腕、脚垫、原有顶点权重和动画，只增加 540 字节的三角索引。调整绒毛、脸部和爪尖，猫狗用实际落脚点和前后躯的错相做转弯，牧场用原模型补羽毛、蹄、羊毛和角。水生动物的鳃、鳍条和触须随身体摆动。木作、瓦片、编草、灯和工作台用游戏既有材质在 [Timber.ts](../../creator/Timber.ts) 和 [BenchScene.ts](../../creator/BenchScene.ts) 里建立几何体。

图册 36 张缩略图由同一套构件绘制。另有 108 枚图形符号，含木板、稻草、水泥和常用操作。[paint-signs.mjs](../../tools/paint-signs.mjs) 定义矢量形状，[render-kits.mjs](../../tools/render-kits.mjs) 合成两端共用的 [图集](../../creator/art/signs.png)。这些改动未引入外部模型或生成式图像。

在游戏目录用 `node sounds.mjs --workshop` 单独生成六个原创短音效，分别对应锯齿摩擦、麻绳绷紧、针脚穿过、压坯、抹刀搅拌和敲击安装。沿用游戏的本地合成脚本，32 kHz 单声道。拖动时根据实际加工进度触发，限频并遵守游戏音效开关。
