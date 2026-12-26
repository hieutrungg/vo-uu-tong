# Kế hoạch làm lại đồ họa: Vô Ưu Tông

Bạn copy từng khối prompt bên dưới đưa cho AI khác. Có hai loại:

- **Prompt hình (mã S, N, Y, B, C, V):** đưa cho AI tạo ảnh. Viết bằng tiếng Anh vì các công cụ tạo ảnh thường hiểu tốt hơn. Nên chọn công cụ nhận được **ảnh đính kèm làm mẫu**, vì cả bộ hình cần cùng một nét vẽ.
- **Prompt code (mã K):** đưa cho AI lập trình có quyền đọc và sửa thư mục dự án này.

Mỗi khối dùng được độc lập, không cần dán kèm đoạn nào khác.

## Vì sao hình hiện tại xấu

Toàn bộ hình đang được ghép từ đường vẽ SVG viết tay trong `src/art.ts`. Cách này không có chiều sâu, không có chất cọ, và mọi nhân vật chung một khuôn mặt, một dáng đứng. Chỉnh thêm code cũng không khá hơn nhiều, nên kế hoạch này **thay bằng tranh vẽ thật**. Luật chơi, lời thoại và bản lưu giữ nguyên.

## Quyết định chính

| Vấn đề | Cách làm |
|---|---|
| Đệ tử hiện có 3.840 tổ hợp tóc, màu, phụ kiện, không thể vẽ hết | 16 mẫu vẽ trọn vẹn: 4 vai trò x 2 giới tính x 2 kiểu. Muốn đa dạng hơn thì vẽ thêm kiểu 2 và 3, không phải sửa code |
| Màu áo đang cho biết hệ ngũ hành | Chuyển sang vòng màu dưới chân và nền ảnh đại diện |
| Truyện tranh cần 5 nét mặt | Mỗi nhân vật vẽ 5 nét mặt trong cùng một ảnh để giữ đúng mặt |
| Trận nào cũng chung một nền | 12 bối cảnh dùng chung cho cả truyện tranh lẫn trận đấu, mỗi ải một nơi |
| Nền trong suốt hay lỗi | Vẽ trên nền hồng #FF00FF, code tự tách nền và cắt |
| Hình chưa vẽ xong | Hình nào chưa có thì game tự dùng hình cũ, nên lúc nào cũng chạy được |

## Thứ tự làm

| Giai đoạn | Việc | Prompt |
|---|---|---|
| 1. Chốt phong cách | Tạo ảnh mẫu, chọn 1 bản ưng nhất | S1 |
| 2. Làm thử | 1 nhân vật, 1 công trình, 1 bối cảnh, rồi đưa vào game | N05, B01, C01, K1 |
| **Dừng lại xem** | **Chỉ làm tiếp khi bạn thấy 3 hình này đẹp ngay trong game** | |
| 3. Nhân vật và yêu ma | 17 ảnh nhân vật còn lại, 5 ảnh yêu ma | N, Y |
| 4. Công trình và bối cảnh | 14 ảnh công trình, 11 bối cảnh, 1 bản đồ | B, C |
| 5. Đưa vào truyện và bản đồ | Truyện tranh, bản đồ tông môn | K2, K3 |
| 6. Vật phẩm và giao diện | Pháp bảo, biểu tượng, hiệu ứng, giấy | V, K4 |
| 7. Rà soát | Kiểm tra toàn bộ, dọn code vẽ cũ | K5 |

Đừng bỏ qua bước dừng ở giai đoạn 2. Đổi phong cách lúc mới có 4 ảnh thì rẻ, lúc đã có hơn 50 ảnh thì phải làm lại hết.

## Mẹo để hình đồng bộ

1. Lưu ảnh S1 đã chọn thành `art-src/style.png` và **đính kèm nó vào mọi prompt hình**.
2. Mỗi prompt nên tạo 2 đến 4 bản rồi chọn. Hỏng nhẹ thì dùng prompt sửa ở mục cuối thay vì tạo lại từ đầu.
3. Lưu **đúng tên file** ghi ở mỗi prompt, định dạng PNG. Code dựa vào tên file để biết hình nào là của ai.
4. Trước khi phát hành game, đọc điều khoản của công cụ tạo ảnh xem có cho dùng thương mại không.
5. Không đưa ảnh chụp game gốc làm mẫu. Học không khí thủy mặc thì được, chép nhân vật thì không.

---

## Phần 1. Ảnh mẫu phong cách

#### S1. Ảnh mẫu phong cách

Lưu thành `art-src/style.png` · Đính kèm: không cần

```text
Create a style reference illustration, landscape 3:2 (1536x1024 or larger).

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Original design: do not imitate any existing game, film or character.

SCENE: the courtyard of a small, poor but charming mountain sect. In front stand three different chibi disciples, about 2.5 heads tall: a stocky shield bearer, a slender swordswoman, and a sleepy mage with a jade-tipped staff. Beside them a grumpy green fox demon with a white muzzle. Behind them a two-storey hall with curved slate roof tiles, wooden pillars and glowing paper windows, seen from a high three-quarter angle. Misty ink-wash mountains in the distance. Mood: warm, funny, slightly shabby.

QUALITY TARGET: distinct faces and silhouettes for every character, fabric folds, roof tiles and wood grain painted with brush texture, clear separation between foreground and background.
AVOID: 3D render, photorealism, flat vector clip-art, plain anime screenshot look, text, letters, watermarks, frames.
```

## Phần 2. Nhân vật (18 ảnh)

Mã file: `nam` là nam, `nu` là nữ, số cuối là kiểu. Làm **N05 trước** để chạy thử.

#### N01. Thể Tu, nam, kiểu 0

Lưu thành `art-src/char-the-nam-0.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a stocky, broad-shouldered young man, square jaw, thick eyebrows, short messy black hair with a topknot, brown sleeveless martial robe over a cream shirt, forearms wrapped in cloth, honest and stubborn. Holds a round wooden shield with bronze studs in every figure.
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

#### N02. Thể Tu, nam, kiểu 1

Lưu thành `art-src/char-the-nam-1.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a big round-bellied cheerful man, shaved head, small beard, ochre monk-like robe, a string of large wooden beads, sleepy kind eyes. Holds a round wooden shield with bronze studs in every figure.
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

#### N03. Thể Tu, nữ, kiểu 0

Lưu thành `art-src/char-the-nu-0.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a sturdy athletic young woman, tanned skin, freckles, high ponytail of dark brown hair tied with a red cord, rust-red short robe with leather shoulder guards, fearless grin. Holds a round wooden shield with bronze studs in every figure.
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

#### N04. Thể Tu, nữ, kiểu 1

Lưu thành `art-src/char-the-nu-1.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a tall calm woman with a long grey-black braid over one shoulder, moss-green robe with bamboo armor plates, heavy eyelids, motherly look. Holds a round wooden shield with bronze studs in every figure.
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

#### N05. Kiếm Tu, nam, kiểu 0

Lưu thành `art-src/char-kiem-nam-0.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a slim proud young man, sharp eyes, long black hair in a high ponytail with a silver crown pin, white and indigo robe with long sleeves, slightly too cool for his own good. Holds a slender straight sword with a jade tassel, held point down in every figure.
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

#### N06. Kiếm Tu, nam, kiểu 1

Lưu thành `art-src/char-kiem-nam-1.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a scruffy wandering swordsman, messy brown shoulder-length hair, straw hat hanging on his back, patched grey-blue robe, a blade of grass between his lips. Holds a slender straight sword with a jade tassel, held point down in every figure.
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

#### N07. Kiếm Tu, nữ, kiểu 0

Lưu thành `art-src/char-kiem-nu-0.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a graceful young woman, long straight black hair with a white ribbon, pale blue and white layered robe, cold elegant expression. Holds a slender straight sword with a jade tassel, held point down in every figure.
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

#### N08. Kiếm Tu, nữ, kiểu 1

Lưu thành `art-src/char-kiem-nu-1.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a petite energetic girl, twin buns with gold ribbons, short yellow and white robe, one missing tooth, mischievous eyes. Holds a slender straight sword with a jade tassel, held point down in every figure.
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

#### N09. Pháp Tu, nam, kiểu 0

Lưu thành `art-src/char-phap-nam-0.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a thin bookish young man, round spectacles, long loose dark-blue hair, deep blue robe with cloud embroidery, ink stains on his fingers. Holds a gnarled wooden staff topped with a glowing-looking solid jade crystal in every figure.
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

#### N10. Pháp Tu, nam, kiểu 1

Lưu thành `art-src/char-phap-nam-1.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a drowsy boy with fluffy white hair, oversized purple-grey robe with sleeves too long for his arms, dark circles under his eyes. Holds a gnarled wooden staff topped with a glowing-looking solid jade crystal in every figure.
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

#### N11. Pháp Tu, nữ, kiểu 0

Lưu thành `art-src/char-phap-nu-0.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a mysterious young woman, long wavy silver hair, violet and midnight-blue robe, crescent moon hairpin, half-closed eyes. Holds a gnarled wooden staff topped with a glowing-looking solid jade crystal in every figure.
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

#### N12. Pháp Tu, nữ, kiểu 1

Lưu thành `art-src/char-phap-nu-1.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a hot-tempered girl, short flame-red hair sticking up, orange and maroon robe with scorched edges, soot on one cheek. Holds a gnarled wooden staff topped with a glowing-looking solid jade crystal in every figure.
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

#### N13. Y Tu, nam, kiểu 0

Lưu thành `art-src/char-y-nam-0.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a gentle young man, neat brown hair in a low bun with a wooden pin, light green robe, a basket of herbs on his back, warm smile. Holds a large bottle gourd with a red cord in every figure.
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

#### N14. Y Tu, nam, kiểu 1

Lưu thành `art-src/char-y-nam-1.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a tiny old-looking man with bushy white eyebrows and a goatee, bald on top, olive robe, suspicious squint, very lively. Holds a large bottle gourd with a red cord in every figure.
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

#### N15. Y Tu, nữ, kiểu 0

Lưu thành `art-src/char-y-nu-0.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a kind young woman, long chestnut hair with small flowers, soft white and leaf-green robe, needle case on her belt. Holds a large bottle gourd with a red cord in every figure.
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

#### N16. Y Tu, nữ, kiểu 1

Lưu thành `art-src/char-y-nu-1.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: a serious young woman, black bob haircut with straight bangs, teal robe with rolled-up sleeves, apron with many small pockets, unimpressed look. Holds a large bottle gourd with a red cord in every figure.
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

#### N17. Tông Sư

Lưu thành `art-src/char-ts.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: the sect grandmaster, a dignified but broke young man with long silver-white hair under a small gold hairpin, faded golden-yellow robe with visible mended patches, holds a wooden staff with a pale jade tip. Looks wise until he opens his mouth. Holds the staff in every figure.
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

#### N18. Bác bếp

Lưu thành `art-src/char-bep.png` · Đính kèm: `style.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): the SAME chibi character drawn five times, arranged as 3 figures in the top row and 2 figures in the bottom row, evenly spaced, never touching or overlapping.

CHARACTER: the sect's cook, a plump middle-aged man with short brown hair, a brown headband, ruddy cheeks and a small moustache, brown work robe with a stained cream apron, holds a large iron soup ladle like a weapon. Holds the ladle in every figure.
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

## Phần 3. Yêu ma (5 ảnh)

Yêu ma đứng bên phải trận đấu nên **quay mặt sang trái**, ngược với đệ tử.

#### Y1. Yêu Hồ, 4 hệ

Lưu thành `art-src/mon-beast.png` · Đính kèm: `style.png`

```text
Create one monster sheet, landscape 3:2 (1536x1024 or larger): the SAME monster in 4 color variants, arranged as 2 in the top row and 2 in the bottom row, evenly spaced, never touching or overlapping.

MONSTER: a chibi fox demon standing on four legs, oversized head, big pointed ears, one bushy tail, sly grin with one small fang, comical rather than scary.
VIEW: full body, three-quarter view, facing the viewer's LEFT in every variant.
CONSISTENCY: identical size, pose and design. Only the color and the small elemental detail change.
VARIANTS, in reading order:
1. wood: green fur, leaves caught in the tail
2. water: blue fur, wet drooping whiskers
3. fire: red-orange fur, tail tip shaped like a flame
4. earth: sandy brown fur, dusty paws

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### Y2. Oán Linh, 5 hệ

Lưu thành `art-src/mon-ghost.png` · Đính kèm: `style.png`

```text
Create one monster sheet, landscape 3:2 (1536x1024 or larger): the SAME monster in 5 color variants, arranged as 3 in the top row and 2 in the bottom row, evenly spaced, never touching or overlapping.

MONSTER: a chubby floating ghost, fully opaque, rounded bell-shaped body with a ragged wavy hem, stubby arms, grumpy eyes and an open round mouth, a small curl of hair on top, comical rather than scary.
VIEW: full body, three-quarter view, facing the viewer's LEFT in every variant.
CONSISTENCY: identical size, pose and design. Only the color and the small elemental detail change.
VARIANTS, in reading order:
1. metal: pale gold, a broken sword stuck through the top of its head
2. wood: pale green, a bamboo shoot growing on its head
3. water: pale blue, dripping
4. fire: pale coral, a candle flame on its head
5. earth: pale tan, a cracked clay pot worn as a hat

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### Y3. Thạch Yêu, 4 hệ

Lưu thành `art-src/mon-golem.png` · Đính kèm: `style.png`

```text
Create one monster sheet, landscape 3:2 (1536x1024 or larger): the SAME monster in 4 color variants, arranged as 2 in the top row and 2 in the bottom row, evenly spaced, never touching or overlapping.

MONSTER: a bulky stone golem with angular boulder body, heavy arms, short legs, tiny annoyed eyes, a tuft of moss like hair, comical rather than scary.
VIEW: full body, three-quarter view, facing the viewer's LEFT in every variant.
CONSISTENCY: identical size, pose and design. Only the color and the small elemental detail change.
VARIANTS, in reading order:
1. metal: golden ore stone with metallic veins
2. water: wet blue-grey river stone with water weeds
3. fire: dark red brick with glowing-looking orange cracks
4. earth: brown boulder with clay patches

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### Y4. Trùm ải 5: Thạch Vương

Lưu thành `art-src/mon-golem-tho-boss.png` · Đính kèm: `style.png` và `mon-golem.png`

```text
Create one boss character, square 1:1 (1024x1024 or larger), a single full-body figure centered, filling about 85% of the image height.

BOSS: the Stone King, a gigantic brown rock golem just woken from a nine-hundred-year nap. Crooked golden crown, moss beard, small mushrooms and a bird nest on his shoulder, crystals growing on his back, one eye still half asleep, very grumpy. Imposing silhouette but funny face.
VIEW: three-quarter view, facing the viewer's LEFT.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### Y5. Trùm cuối: Cửu Vĩ Ma Tôn

Lưu thành `art-src/mon-beast-hoa-boss.png` · Đính kèm: `style.png` và `mon-beast.png`

```text
Create one boss character, square 1:1 (1024x1024 or larger), a single full-body figure centered, filling about 85% of the image height.

BOSS: the Nine-Tailed Demon Lord, a majestic crimson fox demon standing on four legs, exactly nine large cream-tipped tails fanned out behind him, golden forehead mark, gold eyes, a tattered black and gold cape, a single white chicken feather stuck at the corner of his mouth. Tries hard to look terrifying, but is clearly hungry.
VIEW: three-quarter view, facing the viewer's LEFT.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

## Phần 4. Công trình (15 ảnh)

Mỗi công trình có 3 bậc: cấp 1 đến 3, cấp 4 đến 6, cấp 7 trở lên. Phải làm **theo thứ tự**, vì bậc sau đính kèm ảnh bậc trước để ra đúng cùng một tòa nhà. Làm **B01 trước** để chạy thử.

#### B01. Đại Điện, bậc 1

Lưu thành `art-src/bld-hall-1.png` · Đính kèm: `style.png`

```text
Create one isometric building asset for a game.

BUILDING: the main hall of a poor mountain sect: one storey, slate-grey curved tile roof with gold trim, cream walls, red-brown wooden pillars, glowing paper windows, stone platform with front steps on the left face, one roof patch repaired with straw.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B02. Đại Điện, bậc 2

Lưu thành `art-src/bld-hall-2.png` · Đính kèm: `style.png` và `bld-hall-1.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Đại Điện is the main hall of a poor mountain sect: one storey, slate-grey curved tile roof with gold trim, cream walls, red-brown wooden pillars, glowing paper windows, stone platform with front steps on the left face, one roof patch repaired with straw.
UPGRADE: add a smaller second storey with its own curved roof, repair the straw patch, add red lanterns and a carved name board left blank. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B03. Đại Điện, bậc 3

Lưu thành `art-src/bld-hall-3.png` · Đính kèm: `style.png` và `bld-hall-2.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Đại Điện is the main hall of a poor mountain sect: one storey, slate-grey curved tile roof with gold trim, cream walls, red-brown wooden pillars, glowing paper windows, stone platform with front steps on the left face, one roof patch repaired with straw.
UPGRADE: add a third small storey with a jade-green roof and a gold finial, bronze incense burner by the steps, richer carvings, two stone lions. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B04. Linh Điền, bậc 1

Lưu thành `art-src/bld-field-1.png` · Đính kèm: `style.png`

```text
Create one isometric building asset for a game.

BUILDING: a spirit herb farm: four square raised soil plots in a 2 by 2 diamond with narrow paths between them, wooden borders, rows of small green seedlings, one crooked scarecrow.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B05. Linh Điền, bậc 2

Lưu thành `art-src/bld-field-2.png` · Đính kèm: `style.png` và `bld-field-1.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Linh Điền is a spirit herb farm: four square raised soil plots in a 2 by 2 diamond with narrow paths between them, wooden borders, rows of small green seedlings, one crooked scarecrow.
UPGRADE: the herbs grow taller and some turn bright jade, add small irrigation channels and neat bamboo fences. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B06. Linh Điền, bậc 3

Lưu thành `art-src/bld-field-3.png` · Đính kèm: `style.png` và `bld-field-2.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Linh Điền is a spirit herb farm: four square raised soil plots in a 2 by 2 diamond with narrow paths between them, wooden borders, rows of small green seedlings, one crooked scarecrow.
UPGRADE: lush glowing-looking jade herbs with golden fruit, carved stone borders, a tiny water wheel, the scarecrow now wears a fine robe. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B07. Mỏ Linh Thạch, bậc 1

Lưu thành `art-src/bld-mine-1.png` · Đính kèm: `style.png`

```text
Create one isometric building asset for a game.

BUILDING: a spirit stone mine: a rounded grey rocky hill with moss on top, a dark tunnel entrance braced with timber facing front-left, a wooden ore cart on short rails, two small cyan crystals.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B08. Mỏ Linh Thạch, bậc 2

Lưu thành `art-src/bld-mine-2.png` · Đính kèm: `style.png` và `bld-mine-1.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Mỏ Linh Thạch is a spirit stone mine: a rounded grey rocky hill with moss on top, a dark tunnel entrance braced with timber facing front-left, a wooden ore cart on short rails, two small cyan crystals.
UPGRADE: larger clusters of cyan crystals around the entrance, stronger timber frame, a second cart, a hanging lantern. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B09. Mỏ Linh Thạch, bậc 3

Lưu thành `art-src/bld-mine-3.png` · Đính kèm: `style.png` và `bld-mine-2.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Mỏ Linh Thạch is a spirit stone mine: a rounded grey rocky hill with moss on top, a dark tunnel entrance braced with timber facing front-left, a wooden ore cart on short rails, two small cyan crystals.
UPGRADE: big radiant-looking cyan crystals bursting from the hilltop, carved stone gate around the tunnel, rails with a small wooden crane. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B10. Luyện Đan Phòng, bậc 1

Lưu thành `art-src/bld-alchemy-1.png` · Đính kèm: `style.png`

```text
Create one isometric building asset for a game.

BUILDING: an alchemy workshop: small square one-storey pavilion with a jade-green curved roof, dark wood pillars, a round bronze pill furnace with an orange fire mouth standing in front, bundles of drying herbs under the eaves.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B11. Luyện Đan Phòng, bậc 2

Lưu thành `art-src/bld-alchemy-2.png` · Đính kèm: `style.png` và `bld-alchemy-1.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Luyện Đan Phòng is an alchemy workshop: small square one-storey pavilion with a jade-green curved roof, dark wood pillars, a round bronze pill furnace with an orange fire mouth standing in front, bundles of drying herbs under the eaves.
UPGRADE: add a second storey, a bigger furnace with dragon handles, shelves of medicine jars on the porch. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B12. Luyện Đan Phòng, bậc 3

Lưu thành `art-src/bld-alchemy-3.png` · Đính kèm: `style.png` và `bld-alchemy-2.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Luyện Đan Phòng is an alchemy workshop: small square one-storey pavilion with a jade-green curved roof, dark wood pillars, a round bronze pill furnace with an orange fire mouth standing in front, bundles of drying herbs under the eaves.
UPGRADE: add a third storey with a gold finial, an ornate three-legged furnace with gold trim, a chimney pipe shaped like a dragon. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B13. Dẫn Tiên Đài, bậc 1

Lưu thành `art-src/bld-recruit-1.png` · Đính kèm: `style.png`

```text
Create one isometric building asset for a game.

BUILDING: an immortal-summoning gate: a low square stone platform with a round pale jade basin, and over it a wooden ceremonial gate with two red-brown pillars and a jade-green curved roof; between the pillars a solid pale-cyan swirling portal, fully opaque.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B14. Dẫn Tiên Đài, bậc 2

Lưu thành `art-src/bld-recruit-2.png` · Đính kèm: `style.png` và `bld-recruit-1.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Dẫn Tiên Đài is an immortal-summoning gate: a low square stone platform with a round pale jade basin, and over it a wooden ceremonial gate with two red-brown pillars and a jade-green curved roof; between the pillars a solid pale-cyan swirling portal, fully opaque.
UPGRADE: add cyan crystals on both sides of the platform, engraved cloud patterns on the stone, silk banners without text. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### B15. Dẫn Tiên Đài, bậc 3

Lưu thành `art-src/bld-recruit-3.png` · Đính kèm: `style.png` và `bld-recruit-2.png`

```text
Edit the attached building into its next upgrade level. Keep the same camera angle, the same footprint, the same position in the frame and the same style, so the two images can replace each other in a game.

CURRENT BUILDING: Dẫn Tiên Đài is an immortal-summoning gate: a low square stone platform with a round pale jade basin, and over it a wooden ceremonial gate with two red-brown pillars and a jade-green curved roof; between the pillars a solid pale-cyan swirling portal, fully opaque.
UPGRADE: add a golden orb above the roof, white jade pillars with gold rings, a larger swirling portal with solid white cloud curls. It must look clearly richer than the attached version at a glance.
CAMERA: isometric game view, 2:1 diamond, camera looking down about 30 degrees, front corner of the building at the bottom center, left and right sides equally visible, no perspective distortion.
FRAMING: landscape 6:5 or 3:2 (at least 1200 px wide), one building centered, fully visible with a margin, standing on its own small ground base. No surrounding landscape, no people.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

## Phần 5. Bối cảnh và bản đồ (13 ảnh)

12 bối cảnh dùng cho cả truyện tranh lẫn trận đấu. Vì vậy phần trên phải thoáng để đặt bóng thoại, phần dưới phải trống để nhân vật đứng. Làm **C01 trước** để chạy thử.

#### C01. Sau núi (ải 1)

Lưu thành `art-src/bg-nui.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: a grassy clearing behind the sect, crooked pine trees at both sides, a broken wooden chicken coop at the far left, scattered white feathers, layered misty mountains, morning light
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C02. Rừng Trúc Rậm (ải 2)

Lưu thành `art-src/bg-rung.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: inside a dense bamboo forest, tall stalks fading into green mist, fallen leaves, a few bamboo shoots at the edges, slightly eerie
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C03. Suối Lạnh (ải 3)

Lưu thành `art-src/bg-suoi.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: a cold mountain stream running along the back and curving off to the right, mossy boulders at the edges, a flat pebble bank in front, pale blue mist
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C04. Lò Gạch Hoang (ải 4)

Lưu thành `art-src/bg-lo.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: an abandoned brick kiln yard, a big domed red-brick kiln in the far center with a faint orange glow and thin smoke, broken brick piles at the edges, dusty warm light
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C05. Hang Thạch Vương (ải 5)

Lưu thành `art-src/bg-hang.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: a huge underground cave hall, stalactites along the top, clusters of cyan crystals at the edges giving cool light, flat stone floor, a giant stone bed far in the back
COMPOSITION, very important: camera at eye level, looking straight ahead. The floor starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C06. Bãi Kiếm Gãy (ải 6)

Lưu thành `art-src/bg-kiem.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: a windswept field of broken swords stuck in dry ochre ground along the horizon and at the edges, tattered cloth strips, grey melancholic sky
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C07. Đầm Sương Độc (ải 7)

Lưu thành `art-src/bg-dam.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: a poisonous swamp, twisted dead trees at both sides, murky teal pools in the distance, strange mushrooms, layers of yellow-green fog, a firm muddy clearing in front
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C08. Núi Lửa Nhỏ (ải 8)

Lưu thành `art-src/bg-lua.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: the slope of a small volcano, the cone in the back with lava trickling down, dark basalt ground with thin lava cracks at the edges only, orange dusk sky with ash
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C09. Cổng Âm Dương (ải 9)

Lưu thành `art-src/bg-cong.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: the gate between the living and the dead, a huge ceremonial gate in the far center with one black pillar and one white pillar, a large blank sign board, violet mist, pale lanterns at the sides, flat stone pavement
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C10. Đêm trước hang Ma Tôn (ải 10)

Lưu thành `art-src/bg-dem.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: a mountain plateau at night, big pale full moon at the upper right, deep blue layered mountains, pine silhouettes at the edges, faint red foxfire lights far away
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C11. Sân tông môn (chỉ trong truyện)

Lưu thành `art-src/bg-san.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: the front courtyard of the poor sect at daytime, the slate-roofed main hall in the back center, stone-paved yard, a small chicken coop at the far right, laundry line at the far left, mountains behind
COMPOSITION, very important: camera at eye level, looking straight ahead. The ground starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C12. Trong Đại Điện (chỉ trong truyện)

Lưu thành `art-src/bg-dien.png` · Đính kèm: `style.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: the inside of the old main hall, dark wooden pillars, a large faded ink landscape scroll on the back wall, wooden plank floor, a bucket catching a roof leak at the edge, warm lantern light
COMPOSITION, very important: camera at eye level, looking straight ahead. The floor starts at about 42% from the top and fills everything below it: wide, open, fairly flat and empty, because ten characters will stand there. Keep the top 35% calm and low in detail, because speech bubbles go there. Put interesting details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the ground.
```

#### C13. Bản đồ tông môn

Lưu thành `art-src/map.png` · Đính kèm: `style.png` và `art-src/ref/map-layout.png` (prompt K1 sẽ tạo file này)

```text
Paint the ground map of a mountain sect for an isometric management game, landscape 14:9 (1800x1160, or the closest larger size). Buildings are added later by the game, so do NOT draw any building.

CAMERA: isometric game view looking down about 30 degrees, consistent over the whole image.
LAYOUT, follow the attached layout reference exactly (positions are % from left, % from top):
- top 20%: misty layered ink mountains and sky
- five EMPTY flat clearings of packed earth, diamond shaped: A (50, 41) largest, B (74, 36), C (24, 41), D (29, 69) wide, E (72, 66)
- a round stone plaza with a simple yin-yang inlay in the center at (50, 58)
- stone-paved paths from the plaza to each clearing, and one path down to the bottom edge at (50, 98)
- a small lotus pond at (88, 81)
- pines, bushes, rocks and grass only between the clearings and along the edges, never on the paths or the clearings
LOOK: warm beige earth and soft sage-green grass, gentle color variation, painted details that reward zooming in, lower contrast than the game characters.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: buildings, houses, gates, people, animals, text, letters, watermarks, frames, markers or labels.
```

## Phần 6. Vật phẩm và giao diện (4 ảnh)

#### V1. 6 pháp bảo

Lưu thành `art-src/artifacts.png` · Đính kèm: `style.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 6 separate magical artifacts in a strict grid of 3 columns by 2 rows. Each item is centered in its cell, same visual size, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. a frosted cyan jade sword with a gold guard, diagonal
2. a turtle-shell shield, green with gold rim
3. an octagonal bronze mirror with a pale silver surface
4. a golden bell with a red clapper and cord
5. a green bottle gourd with a red cord
6. a red and gold throwing wheel with curved blades

READABILITY: must stay recognizable at 56 px. Strong silhouette, few details, thick outline.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V2. 10 biểu tượng

Lưu thành `art-src/icons.png` · Đính kèm: `style.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 10 separate game interface icons in a strict grid of 5 columns by 2 rows. Each item is centered in its cell, same visual size, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. a cyan spirit crystal
2. a brown ore rock with gold flecks
3. a green three-leaf spirit herb
4. an orange medicine gourd
5. a small pavilion with a jade roof (build)
6. a chibi head with a topknot (disciples)
7. a gate with a cyan portal (recruit)
8. a wooden treasure chest (vault)
9. two crossed swords (battle)
10. an open paper scroll with plain wavy lines (journal)

READABILITY: must stay recognizable at 24 px on both dark brown and cream backgrounds. Very simple shapes, thick outline, light rim.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V3. 6 hiệu ứng trận đấu

Lưu thành `art-src/effects.png` · Đính kèm: `style.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 6 separate brush-stroke combat effects in a strict grid of 3 columns by 2 rows. Each item is centered in its cell, same visual size, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. a white and pale gold crescent sword slash, diagonal from lower left to upper right
2. a bigger, wilder golden slash with ink splatter
3. a green healing swirl with small leaves
4. a golden round shield made of brush strokes
5. a ring of small yellow stars and spirals (dizzy)
6. a violet arrow-like burst bouncing back (reflect)

LOOK: bold calligraphy brush strokes with dry-brush edges, solid opaque paint.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V4. Nền giấy

Lưu thành `art-src/paper.png` · Đính kèm: không cần

```text
Create a seamless tileable texture, square 1:1 (1024x1024): old handmade rice paper, base color #F6EFDF, very subtle fibers and faint warm stains. Extremely low contrast, so that small dark text on top stays easy to read. Left edge must continue into the right edge and top into bottom.
AVOID: text, drawings, folds, dark spots, vignette, borders, shadows.
```

## Phần 7. Prompt sửa hình

Đính kèm ảnh bị lỗi cùng `style.png`, rồi dùng đoạn phù hợp.

**Nền không phải một màu hồng phẳng**

```text
Keep the subject exactly as it is. Replace the entire background with one flat uniform pure magenta #FF00FF. Remove any floor, shadow, glow or gradient around the subject. Keep the outlines crisp.
```

**Lệch phong cách so với ảnh mẫu**

```text
Keep the same subject, pose and layout. Repaint it to match the attached style reference: the same ink outline weight, watercolor shading, paper grain and muted palette. Do not make it look like 3D, flat vector art or photography.
```

**Năm hình trong một ảnh không giống cùng một người**

```text
Use figure 1 as the only correct design. Redraw figures 2 to 5 so that face shape, hairstyle, hair color, clothes, colors, body height and held item match figure 1 exactly. Change only expression and gesture. Keep the 3 plus 2 layout with clear gaps. Everyone faces the viewer's right.
```

**Sai tay, sai ngón hoặc thừa chi tiết** (thay phần trong ngoặc vuông)

```text
Fix only this problem: [describe the problem, for example: figure 3 has three hands]. Leave everything else in the image unchanged.
```

---

## Phần 8. Prompt code

Đưa lần lượt cho AI lập trình, **mỗi prompt một lượt**, xem kết quả rồi mới đưa prompt sau. AI này phải mở được thư mục `D:\DuAnLinhTinh\GameTuTien`.

#### K1. Dựng đường ống hình ảnh, thay nhân vật, yêu ma, công trình, nền trận

Khi nào dùng: đã có `style.png`, `char-kiem-nam-0.png`, `bld-hall-1.png`, `bg-nui.png`.

```text
NHIỆM VỤ: cho game dùng tranh PNG thay cho hình SVG sinh bằng code, theo kiểu có ảnh nào thay ảnh đó.

0. Dự án chưa có git. Chạy git init và commit hiện trạng trước khi sửa, để còn quay lại được.

1. Viết scripts/slice-art.mjs và lệnh "npm run art" (được thêm sharp vào devDependencies). Lệnh đọc art-src/*.png, ghi WebP vào src/assets/art/. Chạy lại nhiều lần vẫn ra kết quả như nhau.
   - Tách nền #FF00FF theo độ gần màu, chỉ tính vùng nối liền với mép ảnh cộng các lỗ hổng kín cùng màu, và khử viền hồng còn sót ở mép. Nếu ảnh đã trong suốt sẵn thì giữ nguyên.
   - Tách từng hình theo vùng liền khối, gộp các mảnh rời nhỏ vào hình gần nhất, sắp theo thứ tự đọc (trên xuống, trái sang phải). Số hình không đúng thì dừng, báo tên file và số hình tìm được.
   - char-<tên>.png có 5 hình theo thứ tự calm, happy, angry, shock, sad. Xuất char-<tên>-<mood>.webp khung 480x640, chân ở 94% chiều cao, thân ở giữa theo chiều ngang. Cả 5 hình dùng CHUNG một tỉ lệ thu phóng, hình calm cao khoảng 90% khung. Xuất thêm char-<tên>-face.webp 320x320, cắt phần đầu của hình calm.
   - mon-beast.png có 4 hình: moc, thuy, hoa, tho. mon-ghost.png có 5 hình: kim, moc, thuy, hoa, tho. mon-golem.png có 4 hình: kim, thuy, hoa, tho. Xuất mon-<loại>-<hệ>.webp khung 640x672, chân ở 94%. mon-golem-tho-boss.png và mon-beast-hoa-boss.png là một hình, cùng khung.
   - bld-<công trình>-<bậc>.png: xuất khung 840x700, giữa theo chiều ngang, mép dưới ở 93% chiều cao. Ba bậc của một công trình dùng chung tỉ lệ thu phóng. Có bảng chỉnh tay (dx, dy, scale) theo tên file.
   - bg-<nơi>.png: xuất bg-<nơi>.webp rộng 1600, giữ tỉ lệ, không tách nền.

2. Trong src/art.ts thêm hàm tra ảnh theo tên bằng import.meta.glob('./assets/art/*.webp', { eager: true, query: '?url', import: 'default' }). Có ảnh thì trả URL ảnh, không có thì trả dataUri của SVG cũ. Dùng chung hàm này cho Phaser (hàm ensure trong scenes.ts) và HTML (hàm image trong ui.ts).

3. Đệ tử: tên ảnh là char-<role>-<nam|nu>-<kiểu>, role là the, kiem, phap, y. Kiểu = look.hair chia lấy dư cho số kiểu đang có của role và giới tính đó, nên sau này thêm kiểu 2, 3 không phải sửa code. Chưa có kiểu nào thì dùng SVG. Sửa discipleKey để khóa texture trùng với ảnh thật sự dùng.

4. Giữ nguyên kích thước hiển thị hiện tại trong SectScene và BattleScene. Chú ý texture mới to gấp đôi SVG (đệ tử 240x320, yêu ma 320x336) nên phải chỉnh setScale, cả vùng bấm trong clickable. Công trình giữ khung 840x700 nên không đổi.

5. Hệ ngũ hành trước đây nhận ra nhờ màu áo. Thay bằng: vòng elip màu ELEMENT_COLOR dưới chân mỗi người trong trận, và nền màu nhạt theo hệ sau ảnh đại diện trong ui.ts.

6. Nền trận theo ải, chỉ số ải từ 0 đến 9: nui, rung, suoi, lo, hang, kiem, dam, lua, cong, dem. Truyền chỉ số ải qua BattleData. Ảnh phải phủ kín màn hình ở cả màn ngang lẫn dọc, đường chân trời nằm sau lưng nhân vật.

7. Xuất hình nền bản đồ SVG hiện tại (hàm sectSvg) kèm chấm đánh dấu 5 vị trí trong SITES thành art-src/ref/map-layout.png, để tôi dùng làm mẫu bố cục cho AI vẽ.

KẾT QUẢ CẦN CHO TÔI XEM: ảnh chụp bản đồ có Đại Điện mới và một trận ở ải 1 có nhân vật mới (dùng bản lưu thử có một Kiếm Tu nam).

QUY TẮC CHUNG
- Dự án: D:\DuAnLinhTinh\GameTuTien, TypeScript + Phaser 4 + Vite. Đọc src/art.ts, src/scenes.ts, src/ui.ts, src/comic.ts, src/main.ts, src/style.css trước khi sửa.
- Không sửa luật chơi (src/game.ts), lời thoại (src/story.ts) hay cấu trúc bản lưu. Bản lưu cũ phải đọc được.
- Chữ hiển thị trong game là tiếng Việt có dấu.
- Không tự vẽ hình mới. Chỉ dùng ảnh trong art-src/. Ảnh nào chưa có thì game vẫn dùng hình SVG cũ, không báo lỗi.
- Không xóa localStorage của người dùng ở http://localhost. Muốn thử bản lưu khác thì mở game bằng http://[::1]:<cổng> để tách bản lưu.
- Xong việc phải chạy npm test và npm run build, cả hai đều qua. Mở game xem ở 1280x800, 375x812 và 812x375, chụp ảnh màn hình cho tôi xem, và nói rõ phần nào chưa kiểm tra.
```

#### K2. Đưa tranh vào truyện tranh

Khi nào dùng: đã có đủ 18 ảnh nhân vật, 5 ảnh yêu ma, 12 bối cảnh, và đã chạy `npm run art`.

```text
NHIỆM VỤ: truyện tranh dùng tranh vẽ thay cho SVG.

1. src/comic.ts hiện nhét cả khung vào một ảnh SVG (frameSvg), mà ảnh SVG kiểu này không tải được ảnh bên ngoài. Chuyển mỗi khung thành các lớp HTML: ảnh nền bg-<place>.webp phủ kín (object-fit: cover), rồi từng nhân vật là một ảnh đặt tuyệt đối theo phần trăm, rồi bóng thoại và lời dẫn như cũ.
2. Nhân vật dùng char-<tên>-<mood>.webp. Tông Sư là char-ts, bác bếp là char-bep, hai đệ tử a và b dùng đúng ảnh như ngoài trận. Yêu ma dùng mon-*.webp.
3. Ảnh gốc: người quay phải, yêu ma quay trái. Trong khung, ai đứng bên trái phải quay sang phải và ai đứng bên phải phải quay sang trái, để hai bên nhìn nhau.
4. Giữ vị trí và cỡ người như frameSvg đang làm: 1 người ở giữa, 2 người ở khoảng 26% và 74%, 3 người ở 18%, 50% và 82%; khung cận cảnh (close) phóng to khoảng 1,45 lần, có vạch tốc độ và lớp phủ sáng. Bóng thoại không được che mắt hay miệng.
5. Giữ nguyên mọi hành vi: bấm để hiện khung tiếp, Bỏ qua, phím Esc, xem lại trong Nhật ký, và việc kết thúc ngay khi bấm mà không chờ sự kiện close.
6. Mở lần lượt cả 12 chương (48 khung) để kiểm tra, chụp ít nhất 4 chương ở máy tính và 1 chương ở 375x812.

QUY TẮC CHUNG
- Dự án: D:\DuAnLinhTinh\GameTuTien, TypeScript + Phaser 4 + Vite. Đọc src/art.ts, src/scenes.ts, src/ui.ts, src/comic.ts, src/main.ts, src/style.css trước khi sửa.
- Không sửa luật chơi (src/game.ts), lời thoại (src/story.ts) hay cấu trúc bản lưu. Bản lưu cũ phải đọc được.
- Chữ hiển thị trong game là tiếng Việt có dấu.
- Không tự vẽ hình mới. Chỉ dùng ảnh trong art-src/. Ảnh nào chưa có thì game vẫn dùng hình SVG cũ, không báo lỗi.
- Không xóa localStorage của người dùng ở http://localhost. Muốn thử bản lưu khác thì mở game bằng http://[::1]:<cổng> để tách bản lưu.
- Xong việc phải chạy npm test và npm run build, cả hai đều qua. Mở game xem ở 1280x800, 375x812 và 812x375, chụp ảnh màn hình cho tôi xem, và nói rõ phần nào chưa kiểm tra.
```

#### K3. Thay bản đồ tông môn

Khi nào dùng: đã có `map.png` và đủ 15 ảnh công trình.

```text
NHIỆM VỤ: thay nền bản đồ và đặt công trình khớp với tranh.

1. Thêm map.png vào scripts/slice-art.mjs: xuất map.webp 1800x1160 kiểu phủ kín, không tách nền. Nếu ảnh gốc đủ lớn thì xuất 3600x2320 và hiển thị ở nửa tỉ lệ cho nét khi phóng to.
2. SectScene dùng map.webp thay cho sectSvg, vẫn lui về SVG khi thiếu ảnh. WORLD giữ 1800x1160.
3. Tranh do AI vẽ có thể lệch bố cục. Xem ảnh, chỉnh SITES để tâm mỗi công trình nằm đúng giữa bãi đất trống. Chỉnh theo: vùng đi dạo trong hàm stroll, chỗ đứng làm việc trong hàm spot, vị trí nhãn tên, và bảng chỉnh tay của công trình.
4. Kiểm tra: công trình không trôi lơ lửng hay đè lên đường, người đứng trước công trình thì che công trình và ngược lại, nhãn không đè nhau, bấm vào từng công trình mở đúng bảng, kéo và phóng bản đồ không lộ mép.
5. Chụp bản đồ ở cả ba bậc công trình (cấp 1, cấp 4, cấp 7).

QUY TẮC CHUNG
- Dự án: D:\DuAnLinhTinh\GameTuTien, TypeScript + Phaser 4 + Vite. Đọc src/art.ts, src/scenes.ts, src/ui.ts, src/comic.ts, src/main.ts, src/style.css trước khi sửa.
- Không sửa luật chơi (src/game.ts), lời thoại (src/story.ts) hay cấu trúc bản lưu. Bản lưu cũ phải đọc được.
- Chữ hiển thị trong game là tiếng Việt có dấu.
- Không tự vẽ hình mới. Chỉ dùng ảnh trong art-src/. Ảnh nào chưa có thì game vẫn dùng hình SVG cũ, không báo lỗi.
- Không xóa localStorage của người dùng ở http://localhost. Muốn thử bản lưu khác thì mở game bằng http://[::1]:<cổng> để tách bản lưu.
- Xong việc phải chạy npm test và npm run build, cả hai đều qua. Mở game xem ở 1280x800, 375x812 và 812x375, chụp ảnh màn hình cho tôi xem, và nói rõ phần nào chưa kiểm tra.
```

#### K4. Pháp bảo, biểu tượng, hiệu ứng, giao diện

Khi nào dùng: đã có `artifacts.png`, `icons.png`, `effects.png`, `paper.png`.

```text
NHIỆM VỤ: thay nốt hình nhỏ và làm giao diện hợp với tranh mới.

1. Thêm vào scripts/slice-art.mjs:
   - artifacts.png lưới 3x2, thứ tự: kiem, giap, kinh, linh, holo, luan. Xuất art-<tên>.webp 160x160.
   - icons.png lưới 5x2, thứ tự: stone, ore, herb, pill, build, disciples, recruit, vault, battle, log. Xuất icon-<tên>.webp 96x96.
   - effects.png lưới 3x2, thứ tự: slash, slash-big, heal, guard, stun, reflect. Xuất fx-<tên>.webp 384x384.
   - paper.png: xuất paper.webp 512x512, không tách nền.
   Với ba ảnh lưới, cắt theo ô vì mỗi món có thể gồm nhiều mảnh rời.
2. Dùng ảnh pháp bảo ở Bảo khố, trang đệ tử và cạnh nhân vật trong trận (giữ cỡ hiển thị cũ, texture mới to gấp đôi). Dùng biểu tượng ở mọi chỗ gọi icon().
3. Trong BattleScene thay hình vẽ tay của hàm slash và ring bằng ảnh fx. Chém của phe địch thì lật ngang. Thêm fx-stun khi choáng và fx-reflect khi phản đòn. Tôn trọng prefers-reduced-motion như code hiện có.
4. Giao diện: dùng paper.webp làm nền bảng, giữ bố cục và chức năng. Chỉnh màu, viền, bóng đổ và khoảng cách cho hợp với tranh. Chữ thường phải đạt tương phản ít nhất 4,5:1 trên nền giấy, nút bấm cao ít nhất 44 px, trừ thanh nút dưới đã có cỡ riêng.
5. Chụp: Bảo khố, trang đệ tử, màn chọn đội, một trận đang đánh, bảng thắng.

QUY TẮC CHUNG
- Dự án: D:\DuAnLinhTinh\GameTuTien, TypeScript + Phaser 4 + Vite. Đọc src/art.ts, src/scenes.ts, src/ui.ts, src/comic.ts, src/main.ts, src/style.css trước khi sửa.
- Không sửa luật chơi (src/game.ts), lời thoại (src/story.ts) hay cấu trúc bản lưu. Bản lưu cũ phải đọc được.
- Chữ hiển thị trong game là tiếng Việt có dấu.
- Không tự vẽ hình mới. Chỉ dùng ảnh trong art-src/. Ảnh nào chưa có thì game vẫn dùng hình SVG cũ, không báo lỗi.
- Không xóa localStorage của người dùng ở http://localhost. Muốn thử bản lưu khác thì mở game bằng http://[::1]:<cổng> để tách bản lưu.
- Xong việc phải chạy npm test và npm run build, cả hai đều qua. Mở game xem ở 1280x800, 375x812 và 812x375, chụp ảnh màn hình cho tôi xem, và nói rõ phần nào chưa kiểm tra.
```

#### K5. Rà soát và dọn code cũ

Đã xong 25/12/2026. Từ đây game không còn hình SVG dự phòng: thiếu ảnh thì `npm run art:check` báo và `npm run build` dừng.

Khi nào dùng: mọi hình đã vào game và bạn đã ưng.

```text
NHIỆM VỤ: kiểm tra toàn bộ rồi bỏ phần vẽ SVG không còn dùng.

1. Viết lệnh kiểm tra "npm run art:check": liệt kê mọi ảnh game có thể cần và báo ảnh thiếu. Danh sách gồm 18 nhân vật x 6 ảnh (5 nét mặt và ảnh mặt), 15 yêu ma, 15 công trình, 12 bối cảnh, 1 bản đồ, 6 pháp bảo, 10 biểu tượng, 6 hiệu ứng, 1 nền giấy.
2. CHỈ KHI không thiếu ảnh nào: xóa các hàm vẽ SVG không còn ai gọi trong src/art.ts. Giữ lại INK, ELEMENT_COLOR, buildingTier, WORLD, SITES, BUILDING_ORIGIN, các kiểu Mood, Place, Drawn, IconName và những gì còn được dùng. Nếu còn thiếu ảnh thì dừng lại và báo tôi.
3. Tối ưu tải: chỉ tải trước ảnh của màn hình đang mở, nền trận và truyện tải khi cần. Báo tổng dung lượng ảnh và dung lượng tải lần đầu. Mục tiêu lần đầu dưới 5 MB, nếu không đạt thì nói con số thật và lý do.
4. Chơi thử từ đầu: ván mới, truyện mở đầu, giao việc, luyện khí, đánh ải 1, xem lại truyện trong Nhật ký. Thử thêm một bản lưu cũ. Không được có lỗi trong console.
5. Báo cáo: ảnh nào còn viền hồng, lệch chân, sai tỉ lệ hoặc lạc phong cách, kèm mã prompt trong KE-HOACH-DO-HOA.md để tôi tạo lại.

QUY TẮC CHUNG
- Dự án: D:\DuAnLinhTinh\GameTuTien, TypeScript + Phaser 4 + Vite. Đọc src/art.ts, src/scenes.ts, src/ui.ts, src/comic.ts, src/main.ts, src/style.css trước khi sửa.
- Không sửa luật chơi (src/game.ts), lời thoại (src/story.ts) hay cấu trúc bản lưu. Bản lưu cũ phải đọc được.
- Chữ hiển thị trong game là tiếng Việt có dấu.
- Không tự vẽ hình mới. Chỉ dùng ảnh trong art-src/. Ảnh nào chưa có thì game vẫn dùng hình SVG cũ, không báo lỗi.
- Không xóa localStorage của người dùng ở http://localhost. Muốn thử bản lưu khác thì mở game bằng http://[::1]:<cổng> để tách bản lưu.
- Xong việc phải chạy npm test và npm run build, cả hai đều qua. Mở game xem ở 1280x800, 375x812 và 812x375, chụp ảnh màn hình cho tôi xem, và nói rõ phần nào chưa kiểm tra.
```

## Phần 9. Danh sách để đánh dấu

| Xong | Mã | Nội dung | File trong `art-src/` |
|---|---|---|---|
| ☑ | S1 | Ảnh mẫu phong cách | `style.png` |
| ☑ | N01 | Thể Tu, nam, kiểu 0 | `char-the-nam-0.png` |
| ☑ | N02 | Thể Tu, nam, kiểu 1 | `char-the-nam-1.png` |
| ☑ | N03 | Thể Tu, nữ, kiểu 0 | `char-the-nu-0.png` |
| ☑ | N04 | Thể Tu, nữ, kiểu 1 | `char-the-nu-1.png` |
| ☑ | N05 | Kiếm Tu, nam, kiểu 0 | `char-kiem-nam-0.png` |
| ☑ | N06 | Kiếm Tu, nam, kiểu 1 | `char-kiem-nam-1.png` |
| ☑ | N07 | Kiếm Tu, nữ, kiểu 0 | `char-kiem-nu-0.png` |
| ☑ | N08 | Kiếm Tu, nữ, kiểu 1 | `char-kiem-nu-1.png` |
| ☑ | N09 | Pháp Tu, nam, kiểu 0 | `char-phap-nam-0.png` |
| ☑ | N10 | Pháp Tu, nam, kiểu 1 | `char-phap-nam-1.png` |
| ☑ | N11 | Pháp Tu, nữ, kiểu 0 | `char-phap-nu-0.png` |
| ☑ | N12 | Pháp Tu, nữ, kiểu 1 | `char-phap-nu-1.png` |
| ☑ | N13 | Y Tu, nam, kiểu 0 | `char-y-nam-0.png` |
| ☑ | N14 | Y Tu, nam, kiểu 1 | `char-y-nam-1.png` |
| ☑ | N15 | Y Tu, nữ, kiểu 0 | `char-y-nu-0.png` |
| ☑ | N16 | Y Tu, nữ, kiểu 1 | `char-y-nu-1.png` |
| ☑ | N17 | Tông Sư | `char-ts.png` |
| ☑ | N18 | Bác bếp | `char-bep.png` |
| ☑ | Y1 | Yêu Hồ, 4 hệ | `mon-beast.png` |
| ☑ | Y2 | Oán Linh, 5 hệ | `mon-ghost.png` |
| ☑ | Y3 | Thạch Yêu, 4 hệ | `mon-golem.png` |
| ☑ | Y4 | Trùm ải 5: Thạch Vương | `mon-golem-tho-boss.png` |
| ☑ | Y5 | Trùm cuối: Cửu Vĩ Ma Tôn | `mon-beast-hoa-boss.png` |
| ☑ | B01 | Đại Điện, bậc 1 | `bld-hall-1.png` |
| ☑ | B02 | Đại Điện, bậc 2 | `bld-hall-2.png` |
| ☑ | B03 | Đại Điện, bậc 3 | `bld-hall-3.png` |
| ☑ | B04 | Linh Điền, bậc 1 | `bld-field-1.png` |
| ☑ | B05 | Linh Điền, bậc 2 | `bld-field-2.png` |
| ☑ | B06 | Linh Điền, bậc 3 | `bld-field-3.png` |
| ☑ | B07 | Mỏ Linh Thạch, bậc 1 | `bld-mine-1.png` |
| ☑ | B08 | Mỏ Linh Thạch, bậc 2 | `bld-mine-2.png` |
| ☑ | B09 | Mỏ Linh Thạch, bậc 3 | `bld-mine-3.png` |
| ☑ | B10 | Luyện Đan Phòng, bậc 1 | `bld-alchemy-1.png` |
| ☑ | B11 | Luyện Đan Phòng, bậc 2 | `bld-alchemy-2.png` |
| ☑ | B12 | Luyện Đan Phòng, bậc 3 | `bld-alchemy-3.png` |
| ☑ | B13 | Dẫn Tiên Đài, bậc 1 | `bld-recruit-1.png` |
| ☑ | B14 | Dẫn Tiên Đài, bậc 2 | `bld-recruit-2.png` |
| ☑ | B15 | Dẫn Tiên Đài, bậc 3 | `bld-recruit-3.png` |
| ☑ | C01 | Sau núi (ải 1) | `bg-nui.png` |
| ☑ | C02 | Rừng Trúc Rậm (ải 2) | `bg-rung.png` |
| ☑ | C03 | Suối Lạnh (ải 3) | `bg-suoi.png` |
| ☑ | C04 | Lò Gạch Hoang (ải 4) | `bg-lo.png` |
| ☑ | C05 | Hang Thạch Vương (ải 5) | `bg-hang.png` |
| ☑ | C06 | Bãi Kiếm Gãy (ải 6) | `bg-kiem.png` |
| ☑ | C07 | Đầm Sương Độc (ải 7) | `bg-dam.png` |
| ☑ | C08 | Núi Lửa Nhỏ (ải 8) | `bg-lua.png` |
| ☑ | C09 | Cổng Âm Dương (ải 9) | `bg-cong.png` |
| ☑ | C10 | Đêm trước hang Ma Tôn (ải 10) | `bg-dem.png` |
| ☑ | C11 | Sân tông môn (chỉ trong truyện) | `bg-san.png` |
| ☑ | C12 | Trong Đại Điện (chỉ trong truyện) | `bg-dien.png` |
| ☑ | C13 | Bản đồ tông môn | `map.png` |
| ☑ | V1 | 6 pháp bảo | `artifacts.png` |
| ☑ | V2 | 10 biểu tượng | `icons.png` |
| ☑ | V3 | 6 hiệu ứng trận đấu | `effects.png` |
| ☑ | V4 | Nền giấy | `paper.png` |

Tổng cộng 56 ảnh và 5 prompt code.

## Không nằm trong kế hoạch này

- **Hoạt hình từng khung (đi, chém):** nhân vật vẫn nhún và nghiêng bằng code như hiện nay. AI tạo ảnh khó giữ nhân vật giống nhau qua nhiều khung chuyển động.
- **Phẩm chất đệ tử có hình riêng:** vẫn phân biệt bằng màu viền như hiện nay.
- **Hình con gà:** truyện có nhắc nhưng chưa khung nào vẽ gà, muốn có thì phải sửa thêm kịch bản.
