# Kế hoạch đồ họa đợt 3: thêm chiều sâu cho các màn còn phẳng

Ngày lập: 25/12/2026. Trạng thái: **xong cả 6 bước (44 ảnh), thêm tờ `near4`.** Đợt 1 ở [KE-HOACH-DO-HOA.md](KE-HOACH-DO-HOA.md), đợt 2 ở [KE-HOACH-DO-HOA-2.md](KE-HOACH-DO-HOA-2.md).

Bản đồ tông môn đã có chiều sâu nhờ ba thứ: lớp gần che lớp xa, bóng dưới chân, và cảnh vật nối liền nhau. Đợt này đem đúng ba thứ đó sang các màn còn lại.

## Đang phẳng ở đâu

Soát bản đang chạy ở 1280x800 và 375x812:

| Màn | Vì sao phẳng |
|---|---|
| Trận đấu | Chỉ có một tranh nền. Không có gì đứng gần hơn nhân vật, chân không có bóng, người đứng gần và xa to bằng nhau. Trên điện thoại, một phần ba dưới màn hình là sàn trống |
| Chiêu mộ | Ba mặt tròn và chữ. Đây là lúc đáng xem nhất mà không có cảnh |
| Kết quả trận | Một hộp chữ nhỏ, thắng và thua trông giống nhau |
| Tiên Sạn, Bảo khố, công pháp | Chữ trên nền kem, không biết mình đang ở đâu |
| Đệ tử đi lại, đánh nhau | Mỗi người một dáng đứng, đi thì trượt, đánh thì lao cả hình |
| Tông môn | Chưa có con vật nào, người làm việc đứng tay không |
| Chọn ải | Chỉ có tên ải, không thấy đường đi |

Trong ảnh quảng cáo của game gốc, nhân vật đứng trên bệ đá bay, bảng có khung cuộn, mây trùm lên góc bảng. Mình học cách dựng lớp, không chép hình.

## Sáu bước

Mỗi bước vẽ xong là ráp vào game rồi mới sang bước sau. Bước nào cũng dùng được riêng.

| Bước | Màn | Ảnh phải vẽ | Mã |
|---|---|---|---|
| 1 | Trận đấu có tiền cảnh | 3 | V10 tới V12 |
| 2 | Chiêu mộ và kết quả trận | 3 | C19, V13, V14 |
| 3 | Tiên Sạn, Bảo khố, công pháp có bối cảnh | 3 | C20 tới C22 |
| 4 | Đệ tử có dáng đi, đánh, ngồi thiền | 32, vẽ thử 2 trước | P01 tới P32 |
| 5 | Tông môn có con vật và đồ nghề | 2 | V15, V16 |
| 6 | Bản đồ hành trình mười ải | 1 | C23 |

Tổng 44 ảnh. Nếu phải cắt thì bỏ bước 6 trước. Bước 4 tốn nhất, nhưng cũng làm game sống nhất.

### Bước 1. Trận đấu có tiền cảnh

**Đã xong 25/12/2026.** Lệch so với prompt gốc: `near1` phải vẽ lại vì màu nền hồng ám vào liễu, lau và vải (lá to hơn, bỏ cành khô có nụ). `near-kiep`, `ru-kiep` đã cắt nhưng chưa có trận nào dùng, vì cảnh độ kiếp không nằm trong `BattleScene`.

- **Lớp gần:** mỗi nơi có một cụm mặt đất ở góc dưới và một hình rủ từ góc trên. Cụm dưới lật ngang để dùng cho góc bên kia. Camera rung thì lớp gần xê dịch nhiều hơn nền.
- **Không cần vẽ:** bóng mềm dưới chân (dùng lại bóng của bản đồ), hàng gần to hơn hàng xa khoảng 15%, tên và thanh máu hạ xuống sát đầu.
- **Xong khi:** không cụm nào che mặt hay thanh máu ở 1280x800 và 375x812; khoảng sàn trống trên điện thoại được lấp; nút Bỏ qua vẫn đọc rõ.
- **File code:** `BattleScene` trong `src/scenes.ts`, bảng tên trong `src/art.ts`.

### Bước 2. Chiêu mộ và kết quả trận

**Đã xong 25/12/2026.** Lệch so với kế hoạch: C19, V13, V14 vẽ bằng Canva, vì tài khoản Codex đang đăng nhập là gói Free, không có công cụ vẽ ảnh. Ảnh mẫu trên Canva là `MAHetYWsmgU` (chính là `style.png`). Đã cắt nhưng chưa dùng: `base-ma`, `deco-sang`, `deco-ruong`, `deco-may`, `deco-muc`, `deco-tua`, `deco-chieng`. Sửa cách chia mảnh trong `slice-art.mjs` nên `fx-stun` có lại đủ sao, `fx-reflect` hết dính ngôi sao lạc.

- **Chiêu mộ:** ba ứng viên đứng nguyên người trên bệ đá giữa biển mây. Phẩm càng cao bệ càng đẹp, nên nhìn bệ là biết người quý.
- **Kết quả trận:** nền là nơi vừa đánh, cả đội đứng ăn mừng hoặc ủ rũ (nét mặt đã vẽ từ đợt 1), dải lụa thắng hoặc thua phía trên.
- **Xong khi:** trên điện thoại vẫn thấy nút Thu nhận của người đầu tiên mà không phải cuộn; thắng và thua phân biệt được khi chưa đọc chữ.
- **File code:** `src/ui.ts`, `src/style.css`.

### Bước 3. Bảng có bối cảnh

**Đã xong 25/12/2026.** Ba ảnh `bg-quan`, `bg-kho`, `bg-sach` vẽ bằng Canva. Dải tranh có ở các bảng: Tiên Sạn, Bảo khố, trao pháp bảo, truyền công pháp, bốn công trình, ải, tháp, bí cảnh (chọn người, ngã rẽ, trở về), khiêu chiến và phán xử. Nút chính thấp hơn bản cũ nhiều nhất 109 điểm. Danh sách công trình và danh sách bí cảnh giữ nguyên vì đã có hình ở từng dòng.

- Đầu mỗi bảng là một dải tranh cao tối đa 160 điểm, trên điện thoại 110. Khách Tiên Sạn, pháp bảo vừa luyện, đệ tử đang học đứng trong dải đó và chìa ra ngoài mép dưới một chút.
- **Không cần vẽ:** bảng ải, tháp và bí cảnh dùng tranh nền của chính nơi đó. Bảng công trình dùng hình công trình trên một góc bản đồ. Phán xử dùng tranh Đại Điện.
- **Xong khi:** mở bảng nào cũng biết đang ở đâu; nút chính không bị đẩy xuống quá 110 điểm so với bây giờ.
- **File code:** `src/ui.ts`, `src/style.css`.

### Bước 4. Đệ tử có dáng

- Mỗi người thêm 6 dáng: hai bước đi, đánh, tuyệt kỹ, trúng đòn, ngồi thiền. Đi thì đổi chân, đang tu luyện thì ngồi thiền trên bản đồ.
- **Vẽ thử P01 và P10 trước.** Rủi ro là người trong ảnh mới không giống người cũ. Nếu hai ảnh này lệch mặt hoặc lệch áo sau hai lần sửa thì dừng bước này, chuyển sang nhún và nghiêng hình bằng code.
- Yêu ma mới có thêm dáng trúng đòn (cả 15 con), ra đòn thì vẫn lao tới như cũ.
- **Xong khi:** đặt cạnh ảnh cũ vẫn nhận ra cùng một người; đổi dáng không giật cỡ; người chưa có dáng thì vẫn dùng ảnh cũ.
- **Đã làm 25/12/2026:** đủ 32 người, 192 ảnh dáng (8,3 MB), vẽ bằng Canva. Code đổi dáng dùng cho cả bản đồ và trận đấu.
- **Khi vẽ lại một người:** sửa trong file ở `art-src/`, rồi chạy `npm run art -- pose-…`. Canva sửa đúng dáng được nhờ nhưng hay làm hỏng dáng khác, nên chỉ lấy dáng đã sửa ghép vào bản cũ.
- **Lỗi nhỏ còn để lại:** Kiếm Tu nữ kiểu 2 có thêm chuôi kiếm ở thắt lưng; Kiếm Tu nữ kiểu 1 có hai tua kiếm khi trúng đòn; Kiếm Tu nam kiểu 2 nhắm mắt ở bước đi thứ hai; Thể Tu nữ kiểu 2 mặt hơi hồng khi trúng đòn.
- **File code:** `scripts/slice-art.mjs` (cắt 6 hình, lấy dáng đi làm chuẩn chiều cao), `src/scenes.ts`, `src/art.ts`.

### Bước 5. Tông môn có sự sống

- Hạc đậu mép suối thỉnh thoảng bay ngang, gà mổ quanh sân, mèo ngủ trước Tiên Sạn, cá dưới cầu. Người làm mỏ cầm cuốc chim, người trồng cầm cuốc, người luyện đan cầm quạt.
- **Xong khi:** người bật giảm chuyển động thì con vật đứng yên; máy yếu không tụt khung hình thấy rõ.
- **Đã làm 25/12/2026:** 8 con vật và 8 món đồ, vẽ bằng Canva, tổng 118 KB. Ngoài con vật đã nêu còn có chó, chim sẻ và rùa; người ngồi thiền có nệm rơm; giỏ, xô, chổi và đống quặng bày quanh công trình.
- **Muốn đổi chỗ hay thêm con:** sửa bảng `PETS`, `PERCHES`, `PROPS` trong `src/art.ts`. Vẽ lại đảo chính thì đo lại các bảng này.
- **File code:** `SectScene` trong `src/scenes.ts`, `src/art.ts`.

### Bước 6. Bản đồ hành trình

- Bảng Vượt ải mở bằng một bức tranh đường núi có mười nơi. Nơi đã qua sáng màu, nơi hiện tại có đội đứng đó, nơi chưa tới mờ trong sương.
- **Xong khi:** bấm vào nơi đã qua đọc lại được chuyện; trên điện thoại cuộn ngang được và tự đứng ở ải hiện tại.
- **Đã làm 25/12/2026:** tranh do Codex vẽ, một lần là đạt. Mỗi nơi là một nút tròn có số và sao, đội hình đứng ở ải kế tiếp, nút "Đọc lại chuyện" hiện ở ải đã qua. Tranh chỉ có mười nơi nên ải 11 đến 15 là hàng ô riêng dưới tranh, hiện khi đã qua ải 10.
- **Vẽ lại tranh thì đo lại** bảng `ROAD` trong `src/art.ts`.
- **File code:** `src/ui.ts`, `src/style.css`, `src/art.ts`.

## Phối hợp và giới hạn

- **Đợt 5 của kế hoạch chiều sâu đang được làm ở phiên khác** và cũng sửa `src/ui.ts`. Bước 1 không đụng file đó nên làm được ngay. Bước 2, 3, 6 chờ đợt 5 xong.
- **Dung lượng:** lần mở đầu hiện tải 2,65 MB, giữ dưới 3 MB. Tranh mới chỉ tải khi mở màn của nó. Con vật và đồ nghề là phần duy nhất cộng vào lần đầu, giữ dưới 150 KB.
- **Tiền cảnh chỉ hiện trong trận**, không hiện trong truyện tranh, vì truyện cắt cùng tranh nền theo khung khác.
- `slice-art.mjs` cần thêm: canh đáy cho hàng trên, canh đỉnh cho hàng dưới của ba ảnh tiền cảnh; và cách cắt ảnh `pose-*`. `check-art.mjs` cần thêm tên mới, mỗi bước thêm phần của bước đó để lệnh build không báo thiếu ảnh chưa vẽ.
- **Cả bộ ảnh:** hiện 29 MB, tính cả 8,3 MB ảnh dáng của bước 4; máy người chơi chỉ tải ảnh của người mình có.
- Prompt tránh màu tím và hồng vì công cụ tách nền dễ xóa nhầm hai màu đó.
- Luật chơi, lời thoại và bản lưu không đổi.

## Tên ảnh sau khi cắt

| File gốc | Tên trong game |
|---|---|
| near1 | near-nui, near-rung, near-suoi, near-lo, ru-nui, ru-rung, ru-suoi, ru-lo |
| near2 | near-hang, near-kiem, near-dam, near-lua, ru-hang, ru-kiem, ru-dam, ru-lua |
| near3 | near-cong, near-dem, near-thap, near-kiep, ru-cong, ru-dem, ru-thap, ru-kiep |
| near4 (3 cột) | near-ma, near-phithang, near-chinh, ru-ma, ru-phithang, ru-chinh |
| bases | base-0 tới base-4 theo phẩm chất, base-ma |
| ornaments | deco-thang, deco-thua, deco-sang, deco-ruong, deco-may, deco-muc, deco-tua, deco-chieng |
| critters | pet-hac, pet-hacbay, pet-ga, pet-meo, pet-cho, pet-ca, pet-se, pet-rua |
| tools | tool-cuocchim, tool-cuoc, tool-quat, tool-choi, tool-gio, tool-xo, tool-quang, tool-chieu |
| pose-*-N | char-*-N-walk1, -walk2, -strike, -skill, -hurt, -sit |
| bg-* | giữ nguyên tên file |

## Prompt bước 1

#### V10. Tiền cảnh: nui, rung, suoi, lo

Lưu thành `art-src/near1.png` · Đính kèm: `bg-nui.png` và `bg-suoi.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 8 separate foreground pieces for game battle scenes in a strict grid of 4 columns by 2 rows. Each item is centered in its cell, wide empty gaps, nothing touching.

These pieces stand closest to the camera, in front of the fighters, at the edges of the screen.
TOP ROW, four LOW GROUND CLUSTERS: each about twice as wide as tall, heavier on the left and thinning out to the right, flat bottom edge.
1. mountain grass, a mossy rock and a broken wooden chicken-coop plank with two white feathers
2. bamboo shoots, fern and fallen bamboo leaves around a fallen bamboo stalk
3. wet mossy river boulders with reeds
4. a heap of broken red bricks with dry weeds
BOTTOM ROW, four HANGING PIECES: each enters from above and hangs down, widest at the top, with a clean flat cut along the top edge, thinning out at the lower tip.
5. a drooping pine branch
6. a leaning tuft of bamboo leaves
7. a hanging willow branch
8. a frayed rope with a rusty iron hook and a torn blank cloth

LOOK: near objects, so bigger brush strokes, thicker outlines and darker, less saturated colors than the characters, about 25 percent darker than the attached scene. Simple large shapes, little inner detail. Match the light and color mood of the attached scenes.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V11. Tiền cảnh: hang, kiem, dam, lua

Lưu thành `art-src/near2.png` · Đính kèm: `bg-hang.png` và `bg-dam.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 8 separate foreground pieces for game battle scenes in a strict grid of 4 columns by 2 rows. Each item is centered in its cell, wide empty gaps, nothing touching.

These pieces stand closest to the camera, in front of the fighters, at the edges of the screen.
TOP ROW, four LOW GROUND CLUSTERS: each about twice as wide as tall, heavier on the left and thinning out to the right, flat bottom edge.
1. cyan crystals growing from dark cave stone
2. two broken swords stuck in dry ochre earth with grass
3. swamp roots with olive-brown speckled mushrooms and mud
4. cracked black basalt with thin solid orange lava lines
BOTTOM ROW, four HANGING PIECES: each enters from above and hangs down, widest at the top, with a clean flat cut along the top edge, thinning out at the lower tip.
5. two dark stalactites
6. a tattered grey battle banner, blank
7. a twisted dead branch with hanging moss
8. a charred black branch with a few orange embers painted solid

LOOK: near objects, so bigger brush strokes, thicker outlines and darker, less saturated colors than the characters, about 25 percent darker than the attached scene. Simple large shapes, little inner detail. Match the light and color mood of the attached scenes.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V12. Tiền cảnh: cong, dem, thap, kiep

Lưu thành `art-src/near3.png` · Đính kèm: `bg-cong.png` và `bg-dem.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 8 separate foreground pieces for game battle scenes in a strict grid of 4 columns by 2 rows. Each item is centered in its cell, wide empty gaps, nothing touching.

These pieces stand closest to the camera, in front of the fighters, at the edges of the screen.
TOP ROW, four LOW GROUND CLUSTERS: each about twice as wide as tall, heavier on the left and thinning out to the right, flat bottom edge.
1. a carved stone balustrade end, half black half white stone
2. dark night grass and a rock lit pale blue from the upper right
3. a coil of heavy iron chain on worn stone with a blank yellow paper talisman
4. scorched stone with one leaning small formation flag, blank
BOTTOM ROW, four HANGING PIECES: each enters from above and hangs down, widest at the top, with a clean flat cut along the top edge, thinning out at the lower tip.
5. a pale paper lantern on a black cord
6. a dark pine branch in moonlight
7. two iron chains with blank yellow paper talismans
8. a ragged piece of dark storm cloud with a gold rim

LOOK: near objects, so bigger brush strokes, thicker outlines and darker, less saturated colors than the characters, about 25 percent darker than the attached scene. Simple large shapes, little inner detail. Match the light and color mood of the attached scenes.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

## Prompt bước 2

#### C19. Dẫn Tiên Đài nhìn gần

Lưu thành `art-src/bg-dai.png` · Đính kèm: `style.png` và `bg-dien.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: a high round recruiting terrace above a sea of clouds, circular worn stone floor with a simple carved ring, a tall stone gate frame with a calm swirl of pale cyan light in the far back center, two blank banners at the far edges, far misty peaks
COMPOSITION, very important: camera at eye level, looking straight ahead. The floor starts at about 48% from the top and is open and empty in the middle, because three characters on stone pedestals will stand there. The image will also be shown cropped to a wide strip (3:1) around the horizon line, so the place must be recognizable from the middle third of the height alone.
DEPTH: three clear distances. Near: dark, simple shapes only at the far left and right edges. Middle: the furniture or structures, full color. Far: pale, soft, low contrast.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character. The second attachment only shows the correct horizon height and empty floor; do not copy its place or colors.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the floor.
```

#### V13. 6 bệ đứng

Lưu thành `art-src/bases.png` · Đính kèm: `style.png` và `bld-recruit-3.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 6 separate round stone pedestals for showing a character in a strict grid of 3 columns by 2 rows. Each item is centered in its cell, wide empty gaps, nothing touching.

All six share one shape: a low round platform seen slightly from above, the flat top an ellipse exactly three times as wide as tall, same size and same camera angle in every cell. The top is empty, because a character will stand on it. They go from poor to precious:
1. a rough grey field stone, chipped, with a few weeds
2. clean cut stone with a thin green jade ring
3. blue-grey stone floating slightly, with small loose rocks hanging below it and a silver ring
4. deep indigo-blue floating rock with carved clouds, gold ring, a few solid dark-blue crystals
5. a magnificent floating rock with golden lotus petals around the rim, gold cloud carving and long rock points below
6. a dark cracked slab with dull red veins, for monsters

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V14. 8 món trang trí

Lưu thành `art-src/ornaments.png` · Đính kèm: `style.png` và `icons.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 8 separate decorations for a game interface in a strict grid of 4 columns by 2 rows. Each item is centered in its cell, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. victory ribbon: a wide orange and gold cloth ribbon with curled ends, blank center, wider than tall
2. defeat ribbon: a wide torn grey-brown cloth ribbon, blank center, wider than tall
3. a sunburst of bold gold and cream brush strokes, round, hollow in the middle
4. an open wooden treasure chest with gold trim, full of cyan crystals
5. a cluster of curling cream clouds with thin gold outline, for the lower LEFT corner of a panel
6. a long dark ink brush stroke, horizontal, dry-brush ends, blank, for a title plate
7. a hanging red tassel with a jade ring
8. a bronze round gong with a wooden mallet

READABILITY: strong silhouette, must work on both dark brown and cream backgrounds.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

## Prompt bước 3

#### C20. Trong Tiên Sạn

Lưu thành `art-src/bg-quan.png` · Đính kèm: `style.png` và `bg-dien.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: inside a cozy roadside inn for immortals: long wooden counter with clay jars at the far right, shelves of cups, two low tables at the far left, warm paper lanterns hanging along the top edge, an open window showing misty mountains in the back center, wooden plank floor
COMPOSITION, very important: camera at eye level, looking straight ahead. The floor starts at about 48% from the top and is open and empty in the middle, because one to four guests will stand there. The image will also be shown cropped to a wide strip (3:1) around the horizon line, so the place must be recognizable from the middle third of the height alone.
DEPTH: three clear distances. Near: dark, simple shapes only at the far left and right edges. Middle: the furniture or structures, full color. Far: pale, soft, low contrast.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character. The second attachment only shows the correct horizon height and empty floor; do not copy its place or colors.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the floor.
```

#### C21. Trong Bảo khố

Lưu thành `art-src/bg-kho.png` · Đính kèm: `style.png` và `bg-dien.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: inside a small sect treasury: heavy wooden shelves with bronze vessels, closed chests and wrapped blades along both sides, a round stone forge with low orange embers in the back center, chains and tools hanging at the far edges, dark stone floor, warm light from the forge
COMPOSITION, very important: camera at eye level, looking straight ahead. The floor starts at about 48% from the top and is open and empty in the middle, because one floating treasure will be shown there. The image will also be shown cropped to a wide strip (3:1) around the horizon line, so the place must be recognizable from the middle third of the height alone.
DEPTH: three clear distances. Near: dark, simple shapes only at the far left and right edges. Middle: the furniture or structures, full color. Far: pale, soft, low contrast.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character. The second attachment only shows the correct horizon height and empty floor; do not copy its place or colors.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the floor.
```

#### C22. Tàng Kinh Các

Lưu thành `art-src/bg-sach.png` · Đính kèm: `style.png` và `bg-dien.png`

```text
Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: inside an old scripture hall: tall shelves full of rolled scrolls and stitched books at both sides, a ladder at the far left, a round moon window in the back center with pale daylight, a low writing desk far in the back, dust in the light, wooden floor
COMPOSITION, very important: camera at eye level, looking straight ahead. The floor starts at about 48% from the top and is open and empty in the middle, because one character sitting in meditation will be shown there. The image will also be shown cropped to a wide strip (3:1) around the horizon line, so the place must be recognizable from the middle third of the height alone.
DEPTH: three clear distances. Near: dark, simple shapes only at the far left and right edges. Middle: the furniture or structures, full color. Far: pale, soft, low contrast.
CONTRAST: background softer and slightly paler than game characters, thinner outlines, so characters stand out.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character. The second attachment only shows the correct horizon height and empty floor; do not copy its place or colors.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the floor.
```

## Prompt bước 5

#### V15. 8 con vật

Lưu thành `art-src/critters.png` · Đính kèm: `style.png` và `map.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 8 separate small animals for an isometric game map in a strict grid of 4 columns by 2 rows. Each item is centered in its cell, wide empty gaps, nothing touching.

ITEMS, in reading order, each seen slightly from above, facing the viewer's RIGHT:
1. a white crane standing on one leg
2. the same white crane flying, wings spread
3. a plump brown hen pecking
4. a sleeping orange cat curled into a ball
5. a scruffy yellow dog sitting, tongue out
6. two orange and white koi seen from above, curved bodies
7. a fat sparrow
8. a small tortoise with moss on its shell

SIZE: they will be shown only 30 to 60 px tall, so simple shapes, thick outline, no tiny detail. Funny, lively, a little lazy.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### V16. 8 món đồ làm việc

Lưu thành `art-src/tools.png` · Đính kèm: `style.png` và `icons.png`

```text
Create one sheet, landscape 3:2 (1536x1024 or larger), with exactly 8 separate small props for workers in a game in a strict grid of 4 columns by 2 rows. Each item is centered in its cell, wide empty gaps, nothing touching.

ITEMS, in reading order:
1. an iron pickaxe with a wooden handle, handle pointing down-left
2. a wooden hoe, handle pointing down-left
3. a round palm-leaf fan for a stove fire
4. a straw broom
5. a woven basket full of green herbs
6. a wooden bucket of water
7. a small pile of cyan crystals and brown ore
8. a round straw meditation mat seen from above, ellipse twice as wide as tall

SIZE: shown only 30 to 70 px tall, so simple shapes and thick outline.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

## Prompt bước 6

#### C23. Bản đồ hành trình

Lưu thành `art-src/bg-hanhtrinh.png` · Đính kèm: `style.png` và `map.png`

```text
Create a painted travel map for a game, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

One winding mountain path leads from the lower left corner to the upper right corner, with ten clearly separate places along it, evenly spaced, each on its own small round clearing. In order from the lower left:
1. a chicken coop behind a small sect, 2. a dense bamboo forest, 3. a cold stream with boulders, 4. an abandoned red brick kiln, 5. a cave mouth with cyan crystals, 6. a field of broken swords, 7. a foggy swamp with dead trees, 8. a small volcano, 9. a gate with one black and one white pillar, 10. a dark peak under a big full moon.
VIEW: looking down at about 45 degrees. Every clearing is a pale empty ellipse beside its place, because a round button will be put on it.
DEPTH: near places at the bottom are large, dark-outlined and rich in color; places toward the top get smaller, paler and more misty. Bands of cloud and layered ridges separate them. The light changes along the path from morning at the lower left to night at the upper right.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, numbers, watermarks, frames, borders, compass, signs.
```

## Prompt bước 4

#### P01. Thể Tu, nam, kiểu 0

Lưu thành `art-src/pose-the-nam-0.png` · Đính kèm: `style.png` và `char-the-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (round wooden shield with bronze studs). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: bashing forward with the shield, whole body leaning into it
4. special skill: planting the shield on the ground and roaring, feet wide
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P02. Thể Tu, nam, kiểu 1

Lưu thành `art-src/pose-the-nam-1.png` · Đính kèm: `style.png` và `char-the-nam-1.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (round wooden shield with bronze studs). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: bashing forward with the shield, whole body leaning into it
4. special skill: planting the shield on the ground and roaring, feet wide
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P03. Thể Tu, nam, kiểu 2

Lưu thành `art-src/pose-the-nam-2.png` · Đính kèm: `style.png` và `char-the-nam-2.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (round wooden shield with bronze studs). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: bashing forward with the shield, whole body leaning into it
4. special skill: planting the shield on the ground and roaring, feet wide
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P04. Thể Tu, nam, kiểu 3

Lưu thành `art-src/pose-the-nam-3.png` · Đính kèm: `style.png` và `char-the-nam-3.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (round wooden shield with bronze studs). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: bashing forward with the shield, whole body leaning into it
4. special skill: planting the shield on the ground and roaring, feet wide
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P05. Thể Tu, nữ, kiểu 0

Lưu thành `art-src/pose-the-nu-0.png` · Đính kèm: `style.png` và `char-the-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (round wooden shield with bronze studs). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: bashing forward with the shield, whole body leaning into it
4. special skill: planting the shield on the ground and roaring, feet wide
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P06. Thể Tu, nữ, kiểu 1

Lưu thành `art-src/pose-the-nu-1.png` · Đính kèm: `style.png` và `char-the-nu-1.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (round wooden shield with bronze studs). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: bashing forward with the shield, whole body leaning into it
4. special skill: planting the shield on the ground and roaring, feet wide
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P07. Thể Tu, nữ, kiểu 2

Lưu thành `art-src/pose-the-nu-2.png` · Đính kèm: `style.png` và `char-the-nu-2.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (round wooden shield with bronze studs). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: bashing forward with the shield, whole body leaning into it
4. special skill: planting the shield on the ground and roaring, feet wide
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P08. Thể Tu, nữ, kiểu 3

Lưu thành `art-src/pose-the-nu-3.png` · Đính kèm: `style.png` và `char-the-nu-3.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (round wooden shield with bronze studs). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: bashing forward with the shield, whole body leaning into it
4. special skill: planting the shield on the ground and roaring, feet wide
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P09. Kiếm Tu, nam, kiểu 0

Lưu thành `art-src/pose-kiem-nam-0.png` · Đính kèm: `style.png` và `char-kiem-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (slender straight sword with a jade tassel). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: a wide horizontal sword slash at the end of its swing, front knee bent
4. special skill: leaping with the sword raised high over the head in both hands
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P10. Kiếm Tu, nam, kiểu 1

Lưu thành `art-src/pose-kiem-nam-1.png` · Đính kèm: `style.png` và `char-kiem-nam-1.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (slender straight sword with a jade tassel). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: a wide horizontal sword slash at the end of its swing, front knee bent
4. special skill: leaping with the sword raised high over the head in both hands
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P11. Kiếm Tu, nam, kiểu 2

Lưu thành `art-src/pose-kiem-nam-2.png` · Đính kèm: `style.png` và `char-kiem-nam-2.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (slender straight sword with a jade tassel). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: a wide horizontal sword slash at the end of its swing, front knee bent
4. special skill: leaping with the sword raised high over the head in both hands
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P12. Kiếm Tu, nam, kiểu 3

Lưu thành `art-src/pose-kiem-nam-3.png` · Đính kèm: `style.png` và `char-kiem-nam-3.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (slender straight sword with a jade tassel). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: a wide horizontal sword slash at the end of its swing, front knee bent
4. special skill: leaping with the sword raised high over the head in both hands
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P13. Kiếm Tu, nữ, kiểu 0

Lưu thành `art-src/pose-kiem-nu-0.png` · Đính kèm: `style.png` và `char-kiem-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (slender straight sword with a jade tassel). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: a wide horizontal sword slash at the end of its swing, front knee bent
4. special skill: leaping with the sword raised high over the head in both hands
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P14. Kiếm Tu, nữ, kiểu 1

Lưu thành `art-src/pose-kiem-nu-1.png` · Đính kèm: `style.png` và `char-kiem-nu-1.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (slender straight sword with a jade tassel). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: a wide horizontal sword slash at the end of its swing, front knee bent
4. special skill: leaping with the sword raised high over the head in both hands
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P15. Kiếm Tu, nữ, kiểu 2

Lưu thành `art-src/pose-kiem-nu-2.png` · Đính kèm: `style.png` và `char-kiem-nu-2.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (slender straight sword with a jade tassel). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: a wide horizontal sword slash at the end of its swing, front knee bent
4. special skill: leaping with the sword raised high over the head in both hands
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P16. Kiếm Tu, nữ, kiểu 3

Lưu thành `art-src/pose-kiem-nu-3.png` · Đính kèm: `style.png` và `char-kiem-nu-3.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (slender straight sword with a jade tassel). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: a wide horizontal sword slash at the end of its swing, front knee bent
4. special skill: leaping with the sword raised high over the head in both hands
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P17. Pháp Tu, nam, kiểu 0

Lưu thành `art-src/pose-phap-nam-0.png` · Đính kèm: `style.png` và `char-phap-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (gnarled wooden staff with a solid jade crystal). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: thrusting the staff forward, free hand open, sleeves blown back
4. special skill: staff raised high, robe and hair lifted by the wind
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P18. Pháp Tu, nam, kiểu 1

Lưu thành `art-src/pose-phap-nam-1.png` · Đính kèm: `style.png` và `char-phap-nam-1.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (gnarled wooden staff with a solid jade crystal). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: thrusting the staff forward, free hand open, sleeves blown back
4. special skill: staff raised high, robe and hair lifted by the wind
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P19. Pháp Tu, nam, kiểu 2

Lưu thành `art-src/pose-phap-nam-2.png` · Đính kèm: `style.png` và `char-phap-nam-2.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (gnarled wooden staff with a solid jade crystal). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: thrusting the staff forward, free hand open, sleeves blown back
4. special skill: staff raised high, robe and hair lifted by the wind
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P20. Pháp Tu, nam, kiểu 3

Lưu thành `art-src/pose-phap-nam-3.png` · Đính kèm: `style.png` và `char-phap-nam-3.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (gnarled wooden staff with a solid jade crystal). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: thrusting the staff forward, free hand open, sleeves blown back
4. special skill: staff raised high, robe and hair lifted by the wind
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P21. Pháp Tu, nữ, kiểu 0

Lưu thành `art-src/pose-phap-nu-0.png` · Đính kèm: `style.png` và `char-phap-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (gnarled wooden staff with a solid jade crystal). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: thrusting the staff forward, free hand open, sleeves blown back
4. special skill: staff raised high, robe and hair lifted by the wind
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P22. Pháp Tu, nữ, kiểu 1

Lưu thành `art-src/pose-phap-nu-1.png` · Đính kèm: `style.png` và `char-phap-nu-1.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (gnarled wooden staff with a solid jade crystal). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: thrusting the staff forward, free hand open, sleeves blown back
4. special skill: staff raised high, robe and hair lifted by the wind
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P23. Pháp Tu, nữ, kiểu 2

Lưu thành `art-src/pose-phap-nu-2.png` · Đính kèm: `style.png` và `char-phap-nu-2.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (gnarled wooden staff with a solid jade crystal). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: thrusting the staff forward, free hand open, sleeves blown back
4. special skill: staff raised high, robe and hair lifted by the wind
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P24. Pháp Tu, nữ, kiểu 3

Lưu thành `art-src/pose-phap-nu-3.png` · Đính kèm: `style.png` và `char-phap-nu-3.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (gnarled wooden staff with a solid jade crystal). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: thrusting the staff forward, free hand open, sleeves blown back
4. special skill: staff raised high, robe and hair lifted by the wind
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P25. Y Tu, nam, kiểu 0

Lưu thành `art-src/pose-y-nam-0.png` · Đính kèm: `style.png` và `char-y-nam-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (large bottle gourd with a red cord). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: swinging the gourd forward by its cord
4. special skill: pouring from the raised gourd, other hand open in blessing, gentle face
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P26. Y Tu, nam, kiểu 1

Lưu thành `art-src/pose-y-nam-1.png` · Đính kèm: `style.png` và `char-y-nam-1.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (large bottle gourd with a red cord). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: swinging the gourd forward by its cord
4. special skill: pouring from the raised gourd, other hand open in blessing, gentle face
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P27. Y Tu, nam, kiểu 2

Lưu thành `art-src/pose-y-nam-2.png` · Đính kèm: `style.png` và `char-y-nam-2.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (large bottle gourd with a red cord). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: swinging the gourd forward by its cord
4. special skill: pouring from the raised gourd, other hand open in blessing, gentle face
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P28. Y Tu, nam, kiểu 3

Lưu thành `art-src/pose-y-nam-3.png` · Đính kèm: `style.png` và `char-y-nam-3.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (large bottle gourd with a red cord). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: swinging the gourd forward by its cord
4. special skill: pouring from the raised gourd, other hand open in blessing, gentle face
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P29. Y Tu, nữ, kiểu 0

Lưu thành `art-src/pose-y-nu-0.png` · Đính kèm: `style.png` và `char-y-nu-0.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (large bottle gourd with a red cord). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: swinging the gourd forward by its cord
4. special skill: pouring from the raised gourd, other hand open in blessing, gentle face
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P30. Y Tu, nữ, kiểu 1

Lưu thành `art-src/pose-y-nu-1.png` · Đính kèm: `style.png` và `char-y-nu-1.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (large bottle gourd with a red cord). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: swinging the gourd forward by its cord
4. special skill: pouring from the raised gourd, other hand open in blessing, gentle face
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P31. Y Tu, nữ, kiểu 2

Lưu thành `art-src/pose-y-nu-2.png` · Đính kèm: `style.png` và `char-y-nu-2.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (large bottle gourd with a red cord). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: swinging the gourd forward by its cord
4. special skill: pouring from the raised gourd, other hand open in blessing, gentle face
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

#### P32. Y Tu, nữ, kiểu 3

Lưu thành `art-src/pose-y-nu-3.png` · Đính kèm: `style.png` và `char-y-nu-3.png`

```text
Create one character sheet, landscape 3:2 (1536x1024 or larger): exactly 6 full-body drawings of ONE chibi character in a strict grid of 3 columns by 2 rows, evenly spaced, never touching or overlapping.

CHARACTER: exactly the person in the second attachment: same face, hair, age, body shape, clothes, colors, accessories and held item (large bottle gourd with a red cord). Do not redesign anything. Accessories stay on the same side of the body in every drawing.
PROPORTIONS: about 2.5 heads tall, the head the same size in all six drawings.
VIEW: three-quarter view, body and face turned toward the viewer's RIGHT in all six.

THE SIX, in reading order:
1. walking, left foot forward, item carried at the side
2. walking, passing step: standing upright on one straight leg, the other knee lifted, legs close together, same height as pose 1
3. attack: swinging the gourd forward by its cord
4. special skill: pouring from the raised gourd, other hand open in blessing, gentle face
5. hurt: knocked backward, one eye shut, arms loose
6. sitting cross-legged in meditation, eyes closed, hands on the knees, item resting beside the leg
No effects, no speed lines, no ground, only the character.

STYLE: hand-painted 2D illustration for a humorous Chinese xianxia sect-management game. Confident ink-brush outlines with varied line weight, dark warm ink #1E1B1A (never pure black), soft watercolor and gouache shading with two or three tonal steps, visible paper grain, light from the upper left. Muted palette: rice paper #DDD5C5, jade #4F9A86, wood #8A4B32, orange #E8923A, gold #E0B04A. Polished commercial mobile-game quality. Match the attached style reference exactly. Original design: do not imitate any existing game, film or character.
BACKGROUND: one flat, uniform, pure magenta #FF00FF everywhere behind the subject, with no gradient, no floor, no cast shadow, no texture. Do not use magenta or hot pink anywhere in the subject. Edges must be crisp and fully opaque, with no glow or transparent parts.
AVOID: text, letters, numbers, logos, watermarks, frames, borders, cropped parts.
```

