# Kế hoạch đồ họa đợt 2: Vô Ưu Tông

Ngày lập: 25/12/2026. Đợt 1 (56 ảnh) nằm ở [KE-HOACH-DO-HOA.md](KE-HOACH-DO-HOA.md). File này gồm 29 ảnh vẽ trước cho các tính năng trong [KE-HOACH-CHIEU-SAU.md](KE-HOACH-CHIEU-SAU.md).

**Trạng thái (25/12/2026): đã vẽ, nghiệm thu và cắt đủ 29 ảnh vào `src/assets/art/`.** `npm run art:check` canh cả bộ mới.

Ảnh nén WebP mức 82 (trước là 90, phóng to không thấy khác): cả bộ còn khoảng 14 MB, lần mở đầu tải 2,65 MB thay vì 3,5 MB.

Khi vẽ lại một ảnh: thay file trong `art-src/`, rồi chạy `npm run art -- <tên file>`. Công trình thì ghi đủ ba bậc, vì ba bậc chung một tỉ lệ.

Sửa so với prompt: N22, N25, N34 lần đầu trông giống nam, đã vẽ lại với yêu cầu mặt tròn, mi dài, vai hẹp. N19 lần đầu che nhầm mắt ở hình 1. Tiên Sạn bậc 3 vẽ nền nhỏ hơn hai bậc đầu, đã bù bằng bảng `TUNE`.

Chỗ đặt Tiên Sạn trên bản đồ mới 1800x1200: (678, 1015), tỉ lệ 0.54.

## Vẽ gì, dùng vào đâu

| Tính năng | Ảnh | Mã |
|---|---|---|
| Đợt 1: trận pháp, chiêu yêu ma | 8 biểu tượng, 6 hiệu ứng | V5, V6 |
| Tháp Trấn Yêu (đang mượn nền ải 1) | 1 bối cảnh | C14 |
| Đợt 2: tri kỷ, oan gia, đạo lữ, phán xử | 4 biểu tượng, hiệu ứng nổi giận | V7, V6 |
| Đợt 3: truyền công, thiên kiếp | 1 biểu tượng, 1 bối cảnh, hiệu ứng sét | V7, C15, V6 |
| Đợt 4: Tiên Sạn, đan phương | công trình 3 bậc, 6 khách, 4 đan, 4 nguyên liệu hiếm | B16 tới B18, V9, V8 |
| Đợt 5: chính ma, phi thăng | 3 biểu tượng, 3 bối cảnh | V7, C16 tới C18 |
| Bớt trùng mặt đệ tử | 16 nhân vật, mỗi người 5 nét mặt | N19 tới N34 |

**Không cần vẽ:** bãi đất cho Tiên Sạn (nửa dưới bản đồ còn hai khoảng cỏ trống, công trình có sẵn nền riêng); cảnh phán xử (ghép từ nhân vật và bối cảnh đã có); hai tranh đoạn kết đầy đủ người (truyện tranh tự ghép người vào bối cảnh).
**Để sau, chờ có luật chơi:** loại yêu ma mới, biểu tượng bộ pháp bảo.

## Tên ảnh sau khi cắt

Gọi bằng `artUrl(tên)`. Thứ tự ô nằm trong `GRIDS` của [slice-art.mjs](scripts/slice-art.mjs).

| File gốc | Tên trong game |
|---|---|
| tactics | form-truongxa, form-quygiap, form-tamtai, form-nguhanh, trick-leap, trick-poison, trick-shell, trick-charge |
| effects2 | fx-poison, fx-taunt, fx-charge, fx-burst, fx-rage, fx-thunder |
| bonds | bond-friend, bond-rival, bond-partner, bond-judge, bond-transfer, bond-good, bond-evil, bond-ascend |
| goods | pill-kiep, pill-the, pill-doc, pill-cuoc, mat-kiep, mat-the, mat-doc, mat-cuoc |
| guests | guest-thuong, guest-ba, guest-tieuthu, guest-thusinh, guest-chinh, guest-ma |
| bg-*, bld-inn-*, char-* | giữ nguyên tên file, riêng char thêm nét mặt |

## Phần 1. Biểu tượng, hiệu ứng, vật phẩm (5 ảnh)

#### V5. 4 trận pháp và 4 chiêu yêu ma (đợt 1)

Lưu thành `art-src/tactics.png` · Đính kèm: `style.png` và `icons.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 8 separate game interface icons in a strict grid of 4 columns by 2 rows. Each item is centered in its cell, same visual size, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. a slender green snake moving fast in an S curve, head like an arrow tip (swift formation)
2. a sturdy dark-green tortoise seen from above, head and four legs visible (defensive formation)
3. a golden sun, a silver crescent moon and a pale blue star placed in a triangle and joined by thin gold lines (three powers formation)
4. five solid orbs in a ring, colored gold, green, blue, red and brown, joined by a gold five-pointed star line (five elements formation)
5. a red-orange fox leaping high in an arc over a small round wooden shield (leap over the front line)
6. a murky green poison bubble shaped like a grumpy little skull, with two drips (poison)
7. a thick grey boulder plate with a chipped edge and a bright glint, deflecting one small arrow (stone armor)
8. two dark claws holding a swirling ball of orange-red fire between them (charging a big attack)

READABILITY: must stay recognizable at 40 px on both dark brown and cream backgrounds. Very simple shapes, strong silhouette, thick outline, light rim. No round badge or frame behind the items.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V6. 6 hiệu ứng trận đấu mới (đợt 1 tới 3)

Lưu thành `art-src/effects2.png` · Đính kèm: `style.png` và `effects.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 6 separate brush-stroke combat effects in a strict grid of 3 columns by 2 rows. Each item is centered in its cell, same visual size, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. a murky olive-green poison cloud with a few bubbles and drips
2. a loud provoking shout: a red-orange jagged brush burst with short thick speed lines, open in the middle (taunt)
3. a ring of orange and gold brush strokes spiralling inward to a small bright core (gathering energy)
4. a huge red-orange explosion of brush strokes with ink splatter, wider than tall (big attack landing)
5. a tall dark-red and orange flame aura, hollow in the middle so a character can stand inside (rage)
6. a thick jagged pale-gold and white lightning bolt striking straight down, with a small splash of sparks at its foot

LOOK: bold calligraphy brush strokes with dry-brush edges, solid opaque paint. Match the brush technique of the attached effects sheet. No characters.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V7. 8 biểu tượng quan hệ và danh tiếng (đợt 2, 3, 5)

Lưu thành `art-src/bonds.png` · Đính kèm: `style.png` và `icons.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 8 separate game interface icons in a strict grid of 4 columns by 2 rows. Each item is centered in its cell, same visual size, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. two small clay wine cups clinking with a tiny splash (close friends)
2. two clenched fists bumping hard with small orange sparks between them (rivals)
3. two interlocked jade rings tied together by one red thread with a bow (married couple)
4. a dark wooden judge block, brick shaped with a carved cloud, slamming down on a small wooden stand (judgement)
5. two open hands, one above the other, with a golden stream of energy flowing from the upper to the lower (passing on cultivation)
6. a white lotus in front of a golden sun disc (righteous path)
7. a dark red demon mask with two black horns and gold eyes, comical (demonic path)
8. a white crane flying steeply upward out of a curl of cloud (ascension)

READABILITY: must stay recognizable at 40 px on both dark brown and cream backgrounds. Very simple shapes, strong silhouette, thick outline, light rim. No round badge or frame behind the items.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V8. 4 loại đan và 4 nguyên liệu hiếm (đợt 4)

Lưu thành `art-src/goods.png` · Đính kèm: `style.png` và `icons.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 8 separate game items in a strict grid of 4 columns by 2 rows. Each item is centered in its cell, same visual size, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. a single large pill, deep blue with a gold lightning-shaped crack, on a tiny gold dish (tribulation pill)
2. a single large pill, rough brown-red like fired clay, wrapped by two bronze bands (body tempering pill)
3. a single large pill, milky white with a fresh green leaf stuck on it (antidote pill)
4. a single large pill, half black and half gold, with a small crooked smile painted on it (gamble pill)
5. a charred branch split by lightning, with small pale-gold sparks painted solid (thunder-struck wood)
6. a knobbly iron-grey root shaped like a little strong man flexing (iron bone root)
7. a pale blue lotus with a drop of dew (snow lotus)
8. a mushroom with two faces on its cap, one laughing and one crying (two-faced mushroom)

READABILITY: must stay recognizable at 40 px on both dark brown and cream backgrounds. Very simple shapes, strong silhouette, thick outline, light rim. No round badge or frame behind the items.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V9. 6 vị khách Tiên Sạn (đợt 4, 5)

Lưu thành `art-src/guests.png` · Đính kèm: `style.png` và `char-kiem-nam-0.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 6 separate chibi characters, six different people in a strict grid of 3 columns by 2 rows. Each item is centered in its cell, same visual size, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. a rich fat merchant with a thin moustache, embroidered teal coat, an abacus under his arm, greedy smile
2. a stooped but lively old village woman with a walking stick and a basket of eggs, brown patched clothes
3. a spoiled young noble lady with an elaborate gold hairpiece, cream and jade robe, round silk fan, bored look
4. a nervous travelling scholar with a huge bamboo book pack on his back, grey-blue robe, empty purse in hand
5. a solemn righteous sect elder with a long black beard, spotless white and gold robe, horsetail whisk, chin raised
6. a sinister demonic cultist with a dark red hood, black robe, pale face and sharp grin, politely holding a shopping list that is blank

PROPORTIONS: about 2.5 heads tall, large expressive head, small body, full body head to toe, all six drawn at the same scale as the attached character sheet.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

## Phần 2. Bối cảnh (5 ảnh)

#### C14. Trong Tháp Trấn Yêu (đang dùng tạm nền ải 1)

Lưu thành `art-src/bg-thap.png` · Đính kèm: `style.png` và `bg-dem.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: the inside of an old demon-sealing tower, a round hall with thick dark-red wooden pillars, heavy iron chains and blank yellow paper talismans hanging at the edges, a spiral wooden staircase far in the back, dim jade lanterns, worn stone floor
COMPOSITION, very important: camera at eye level, looking straight ahead. The floor starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character. The second attachment only shows the correct horizon height and empty foreground; do not copy its place or colors.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C15. Đỉnh núi độ thiên kiếp (đợt 3)

Lưu thành `art-src/bg-kiep.png` · Đính kèm: `style.png` và `bg-dem.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: a bare flat mountain peak during a heavenly tribulation, dark swirling storm clouds opening in a ring in the sky with pale gold light inside, distant thin lightning on the horizon only, scorched stone ground, a few small formation flags at the far edges
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character. The second attachment only shows the correct horizon height and empty foreground; do not copy its place or colors.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C16. Cổng trời phi thăng (đợt 5)

Lưu thành `art-src/bg-phithang.png` · Đính kèm: `style.png` và `bg-dem.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: above the clouds at sunrise, a flat terrace of white jade with soft clouds lapping at the edges, a distant golden heavenly gate at the center of the horizon, wide steps of cloud leading to it, pale gold and soft blue light
COMPOSITION, very important: camera at eye level, looking straight ahead. The terrace starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character. The second attachment only shows the correct horizon height and empty foreground; do not copy its place or colors.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C17. Đoạn kết chính đạo (đợt 5)

Lưu thành `art-src/bg-chinh.png` · Đính kèm: `style.png` và `bg-dem.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: the same small mountain sect after years of good deeds: a grand but cozy courtyard on a bright spring day, a restored three-storey hall with jade roof in the back center, blossoming white plum trees at both sides, long tables of a village feast along the far edges, blank gift banners
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character. The second attachment only shows the correct horizon height and empty foreground; do not copy its place or colors.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C18. Đoạn kết ma đạo (đợt 5)

Lưu thành `art-src/bg-ma.png` · Đính kèm: `style.png` và `bg-dem.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: the same small mountain sect after turning to the demonic path, seen at red dusk: a courtyard with a black three-storey hall with dark-red roof and horned roof ridges in the back center, twisted black pines at both sides, braziers with green fire at the edges, blank black banners, yet the laundry line with mended socks is still there at the far left
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character. The second attachment only shows the correct horizon height and empty foreground; do not copy its place or colors.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

## Phần 3. Tiên Sạn, công trình thứ sáu (3 ảnh)

#### B16. Tiên Sạn, bậc 1

Lưu thành `art-src/bld-inn-1.png` · Đính kèm: `style.png` và `bld-alchemy-1.png`

```text
Create one isometric building asset for a game.

BUILDING: a small roadside inn for immortals and mortals: a one-storey wooden tea house with an open front, brown straw-patched roof, a counter with clay jars, one low table with two stools on the terrace, a blank cloth shop flag on a bamboo pole, one round paper lantern. The second attachment only shows the correct camera angle and base diamond; do not copy its building.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B17. Tiên Sạn, bậc 2

Lưu thành `art-src/bld-inn-2.png` · Đính kèm: `style.png` và `bld-inn-1.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Tiên Sạn is a small roadside inn for immortals and mortals: a one-storey wooden tea house with an open front, brown straw-patched roof, a counter with clay jars, one low table with two stools on the terrace, a blank cloth shop flag on a bamboo pole, one round paper lantern.
UPGRADE: the building now clearly has TWO storeys, so two separate curved roofs one above the other, with new warm brown tiles instead of straw, an upstairs balcony with railing, a row of red lanterns, wine jars stacked by the door. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B18. Tiên Sạn, bậc 3

Lưu thành `art-src/bld-inn-3.png` · Đính kèm: `style.png` và `bld-inn-2.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Tiên Sạn is a small roadside inn for immortals and mortals: a one-storey wooden tea house with an open front, brown straw-patched roof, a counter with clay jars, one low table with two stools on the terrace, a blank cloth shop flag on a bamboo pole, one round paper lantern.
UPGRADE: the building now clearly has THREE storeys, so three separate curved roofs one above another, the top one jade green with a gold finial, balconies on every floor, carved golden trim, many lanterns, a small stone horse trough and a tied cloud-shaped carriage. Make each storey flatter so nothing is cropped at the top. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

## Phần 4. Đệ tử kiểu 2 và 3 (16 ảnh)

Mỗi vai trò và giới tính tăng từ 2 lên 4 kiểu. Bản lưu có sẵn số kiểu tóc từ 0 tới 3 nên code tự nhận, không phải sửa.

#### N19. Thể Tu, nam, kiểu 2

Lưu thành `art-src/char-the-nam-2.png` · Đính kèm: `style.png` và `char-the-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a lean scarred veteran in his fifties, black eyepatch over one eye, grey-streaked hair in a short ponytail, dark navy vest with small iron plates, dry half smile. Holds a round wooden shield with bronze studs in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N20. Thể Tu, nam, kiểu 3

Lưu thành `art-src/char-the-nam-3.png` · Đính kèm: `style.png` và `char-the-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a very short chubby-cheeked boy wearing a bronze cooking-pot helmet far too big for him, oversized teal padded armor, brave face. Holds a round wooden shield with bronze studs in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N21. Thể Tu, nữ, kiểu 2

Lưu thành `art-src/char-the-nu-2.png` · Đính kèm: `style.png` và `char-the-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a big strong jolly village auntie, short curly black hair under a white flowered headscarf, indigo peasant jacket with rolled-up sleeves, rosy cheeks. Holds a round wooden shield with bronze studs in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N22. Thể Tu, nữ, kiểu 3

Lưu thành `art-src/char-the-nu-3.png` · Đính kèm: `style.png` và `char-the-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a tiny fierce girl with short spiky silver-white hair, striped tiger-fur collar, black and gold armored robe, one fang showing. Holds a round wooden shield with bronze studs in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N23. Kiếm Tu, nam, kiểu 2

Lưu thành `art-src/char-kiem-nam-2.png` · Đính kèm: `style.png` và `char-kiem-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: an old sword master, very thin and straight-backed, long white beard, white hair in a tight bun, plain charcoal robe, half-closed amused eyes. Holds a slender straight sword with a jade tassel, held point down in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N24. Kiếm Tu, nam, kiểu 3

Lưu thành `art-src/char-kiem-nam-3.png` · Đính kèm: `style.png` và `char-kiem-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a vain dandy with long wavy auburn hair worn half loose, crimson and gold robe with a wide collar, a beauty mark under one eye, a folded fan tucked in his belt. Holds a slender straight sword with a jade tassel, held point down in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N25. Kiếm Tu, nữ, kiểu 2

Lưu thành `art-src/char-kiem-nu-2.png` · Đính kèm: `style.png` và `char-kiem-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a stern mercenary swordswoman, short choppy black hair, a thin scar across the nose, black robe with a crimson sash and leather arm guards. Holds a slender straight sword with a jade tassel, held point down in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N26. Kiếm Tu, nữ, kiểu 3

Lưu thành `art-src/char-kiem-nu-3.png` · Đính kèm: `style.png` và `char-kiem-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a tall sleepy girl with one very long light-brown braid reaching her knees, sage-green travelling robe, a small pillow tied to her belt, drowsy eyes. Holds a slender straight sword with a jade tassel, held point down in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N27. Pháp Tu, nam, kiểu 2

Lưu thành `art-src/char-phap-nam-2.png` · Đính kèm: `style.png` và `char-phap-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a plump young fortune teller, small round black hat, thin drooping moustache, mustard-yellow robe, a string of old coins on his belt, sly look. Holds a gnarled wooden staff topped with a glowing-looking solid jade crystal in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N28. Pháp Tu, nam, kiểu 3

Lưu thành `art-src/char-phap-nam-3.png` · Đính kèm: `style.png` và `char-phap-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a tall calm man with dark brown skin, long black braids with small gold rings, turquoise and white robe, serene smile. Holds a gnarled wooden staff topped with a glowing-looking solid jade crystal in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N29. Pháp Tu, nữ, kiểu 2

Lưu thành `art-src/char-phap-nu-2.png` · Đính kèm: `style.png` và `char-phap-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a tiny hunched grandmother, grey hair in a round bun, small round spectacles on the tip of her nose, plum-brown robe with a knitted cream shawl, naughty smile. Holds a gnarled wooden staff topped with a glowing-looking solid jade crystal in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N30. Pháp Tu, nữ, kiểu 3

Lưu thành `art-src/char-phap-nu-3.png` · Đính kèm: `style.png` và `char-phap-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: an aloof girl with straight pale ice-blue hair and even bangs, white fur collar, icy blue and white robe, expressionless eyes. Holds a gnarled wooden staff topped with a glowing-looking solid jade crystal in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N31. Y Tu, nam, kiểu 2

Lưu thành `art-src/char-y-nam-2.png` · Đính kèm: `style.png` và `char-y-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a huge muscular gentle giant with short black hair and a small white flower behind one ear, sage-green robe a bit too tight, soft shy smile. Holds a large bottle gourd with a red cord in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N32. Y Tu, nam, kiểu 3

Lưu thành `art-src/char-y-nam-3.png` · Đính kèm: `style.png` và `char-y-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a small boy with an orange-brown bowl haircut, a bandage on his nose, yellow-green robe, a big leather satchel full of leaves. Holds a large bottle gourd with a red cord in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N33. Y Tu, nữ, kiểu 2

Lưu thành `art-src/char-y-nu-2.png` · Đính kèm: `style.png` và `char-y-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a round warm-hearted older herbalist woman, grey-streaked hair under an olive headscarf, ochre and green layered robe, bunches of dried herbs on her belt. Holds a large bottle gourd with a red cord in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### N34. Y Tu, nữ, kiểu 3

Lưu thành `art-src/char-y-nu-3.png` · Đính kèm: `style.png` và `char-y-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a mischievous poison expert, long straight blue-black hair with a green snake-shaped hairpin, dark green and black robe, narrow eyes and a sly smile. Holds a large bottle gourd with a red cord in every figure. The second attachment is a DIFFERENT person: use it only for scale, layout, the held item and the five expressions, never for the face, hair or clothes.
PROPORTIONS: about 2.5 heads tall, large expressive head, small sturdy body, clearly readable hands.
VIEW: full body head to toe, three-quarter view, body and face turned toward the viewer's RIGHT in all five figures.
CONSISTENCY: same height, face, hairstyle, clothes, colors and held item in all five. Only expression and gesture change.

THE FIVE, in reading order:
1. calm: relaxed standing pose, slight smile (this is the main game sprite)
2. happy: eyes closed in a big laugh, open mouth
3. angry: furrowed brows, gritted teeth, leaning forward
4. shock: huge round eyes, open mouth, a sweat drop attached to the head
5. sad: drooping brows, teary eyes, slumped shoulders

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

## Bản đồ có chiều sâu (25/12/2026)

Bản đồ cũ là thảm cỏ phẳng, nhà xếp đối xứng nên trông rời rạc; ảnh cũ còn ở `art-src/ref/map-ban-1.png`. Bản mới có ba tầng đất, suối, cầu, vách đá. Cây đá là hình rời nên che được nhà và người.

Cách vẽ lại, mỗi bước một lần gọi Codex:

1. Ghép nhà lên sơ đồ phẳng `art-src/ref/map-layout-2.png`, cho vẽ thành toàn cảnh `art-src/ref/map-toan-canh.png` (prompt 1).
2. Gỡ nhà khỏi toàn cảnh, được `art-src/map.png` (prompt 2).
3. Vẽ bộ cây đá `art-src/props.png` theo màu của toàn cảnh (prompt 3), chạy `npm run art -- map props`.
4. Đo lại `SITES`, `ROUTES`, `PROPS` trong `src/art.ts`.

Prompt 1:

```text
Paint the finished main scene of an isometric sect-building game, landscape 3:2. The first image is a rough collage with six finished buildings pasted on a flat plan, the second is the style sheet.

Keep all six buildings exactly as they are: same position, size, angle and design. Turn the flat plan around them into a rich, connected place. Bed every building into the land: grass, stones and soft contact shadows around its base, paths leading to its steps. Add large trees, bamboo groves and rocks in clusters behind and in front of buildings, partly covering walls and roofs, so near things overlap far things.

LOOK: Hand-painted Chinese xianxia game art. Confident dark brown ink outlines of varying width, soft watercolor washes inside, warm light from the upper left, soft shadows falling to the lower right. Match the drawing style of the attached style sheet.

GROUND: The open ground is pale warm parchment-sand, almost like bare rice paper, NOT a green lawn. Grass appears only as loose watercolor patches that fade out softly into the pale ground: around the foot of each terrace, along the stream, around rocks. Old stone paving appears in broken patches and dissolves into the sand. This gives calm empty space between rich clusters.

DEPTH: The land is a mountainside cut into terraces at clearly different heights. High terraces have tall retaining walls of rough stone and natural cliff rock (drawn 60 to 110 pixels high), with moss, hanging vines, cracks, and a dark soft shadow at the foot. Wide stone staircases climb between levels, with low stone railings. A waterfall drops from the rocks at the back between the middle and right terrace, runs as a winding stream over small drops, passes under an arched red wooden bridge, and leaves at the lower right as rapids over a cliff edge into mist. The far top edge shows the terraces ending at cliffs, with a sea of clouds and two or three layers of pale misty peaks, kept low and faded. The bottom left and bottom right corners fall away as rocky cliffs into clouds, so the sect stands on a high mountain.

VIEW: Isometric, camera high above, looking down at about 35 degrees. Paths and walls run along the two isometric diagonals.

No people, no text, no border, no user interface.
```

Prompt 2:

```text
Edit the attached painting. Remove only the six buildings: the crystal mine (left), the big hall (top center), the round portal gate (top right), the alchemy house with the furnace (right), the herb garden with four fenced beds (left), and the red two-storey inn (bottom center).

Where each building stood, paint empty flat ground at the same height: worn pale stone paving and warm sand, with grass tufts, moss and small stones around the rim. The ground stays pale and calm, with no outline of a building, no square frame, no wall stubs, no steps leading to nothing. Where a building hid something behind it, continue the cliffs, bushes, railings and mist naturally.

Keep everything else exactly the same, in the same position and size: terraces, retaining walls, stairs, stone railings, waterfall, stream, red bridge, cliffs, bamboo, pines, flowers, mountains, clouds, colors, light and ink-and-watercolor style. No people, no text, no border.
```

Prompt 3 (đính kèm bộ cây đá cũ và toàn cảnh):

```text
Repaint the first attached image, a sprite sheet of 8 landscape objects, so its colors and brushwork match the second attached image, the game scene where they will stand.

Same grid, same 8 objects, same positions, sizes and shapes. Change only the color and finish:
1. camphor tree: olive and moss green crown, yellow-olive in light, dark olive-brown in shade. Brown trunk.
2. bamboo: exactly the greens of the bamboo in the scene, yellow-green stems and leaves, olive shade.
3. mountain pine: exactly the dark olive green needles and warm brown trunk of the pines in the scene.
4. plum tree: creamy white flowers, golden centers, brown trunk.
5. rocks: replace the holed stones with three solid mossy boulders like the grey-brown boulders beside the stream in the scene, with ferns.
6. bush: olive green leaves, creamy white flowers.
7. stone lantern: warm grey-beige stone, warm light.
8. white cloud bank, warm white with pale grey-beige shade.

Shadows are always olive or brown. No blue, no violet, no purple, no pink anywhere in the objects. Background perfectly flat pure magenta #FF00FF with crisp clean edges, no glow, no cast shadow, no text.
```
