# Kế hoạch chặng tiếp theo: Vô Ưu Tông

Ngày lập: 26/12/2026. Trạng thái: **cả 5 bước đã xong, đã commit.**

Chặng này có 5 bước, khoảng 44 ảnh. Bước 1 và 2 gần như chỉ là tranh. Bước 3, 4, 5 có cả tranh lẫn code.

## Game đang thiếu gì

Soát ngày 26/12 bằng cách chơi thử một ván mới, một ván đã vượt 15 ải, và xếp toàn bộ tranh ra xem cạnh nhau.

1. **Tranh nền lạc tông với bản đồ.** Đảo và công trình đã là ngọc trắng, mái ngọc bích, thác nước. Nhưng 22 trên 36 tranh nền vẫn là đất nâu, gỗ cũ, trời màu giấy. Người chơi mới gặp ngay ở khung truyện đầu tiên, và ải 1 tới 10 đều như vậy.
2. **Biển mây dưới quần đảo màu be**, nhìn toàn cảnh thì chiếm gần hết màn hình.
3. **Đệ tử Hóa Thần trông y hệt lúc Phàm Nhân.** Nuôi mấy tiếng mà nhìn không thấy khác.
4. **Tháp Trấn Yêu lặp lại.** Không tầng nào có địa thế, bốn tầng thường luôn mượn đội hình ải 6 tới 9, và chỉ có một tranh nền.
5. **Hết ải 15 là hết truyện.** Sau đó chỉ còn leo tháp hoặc phi thăng.
6. **Lỗi nhỏ:** trên điện thoại, thanh tiền trong các trang bị tràn, số đan dược mất chữ số cuối khi có nhiều tiền.

## Bước 0. Chốt phần đang làm dở

Phiên "Hệ thống bay giữa các đảo" đang làm Yêu Ma Công Sơn và ba loài mới (Ưng Yêu, Xà Yêu, Cua Tinh). Phần này chưa commit.

- Đợi phiên đó xong, chạy `npm test`, `npm run build`, rồi commit.
- **Bước 1 và 2 vẽ song song được**, vì chỉ đụng tới tranh. Dòng CSS ở bước 1 và toàn bộ bước 3, 4, 5 thì phải đợi.

## Bước 1. Biển mây và cảnh trong tông môn (11 ảnh)

**Sẽ thấy:** mở game ra là tiên cảnh, từ khung truyện đầu tiên tới biển mây và các trang Tiên Sạn, Bảo Khố, Phường Thị.

**Đã xong 26/12/2026.** Vẽ thêm ngoài kế hoạch: `prop-cloud` tô lại từ be sang trắng ngọc, đổi màu sương trong `src/scenes.ts`. Ảnh cũ ở `art-src/ref/*-ban-1.png`.

- **Vẽ:** `sea`, `bg-san`, `bg-dien`, `bg-dem`, `bg-dai`, `bg-cho`, `bg-quan`, `bg-kho`, `bg-sach`, `bg-chinh`, `bg-ma`.
- **Giữ chuyện cười:** truyện mở đầu nói tông môn nghèo, nợ tiền gạo. Sân mới là cung điện ngọc nhưng vẫn có dây phơi áo và chuồng gà.
- **Code:**
  - `src/style.css`: thu khoảng cách trong `.purse` trên màn hình hẹp để đủ bốn loại tiền.
  - `src/main.ts`: đổi màu nền lúc đang tải từ be sang màu biển mây mới.
- **Xong khi:** xem lại truyện mở đầu, hai kết chính và ma, sáu trang có tranh ở 1280x800 và 375x812. Tên đảo và chữ thoại vẫn dễ đọc trên nền mới.

## Bước 2. Chiến trường ải 1 tới 10, thiên kiếp và tháp (12 ảnh)

**Sẽ thấy:** mỗi ải là một nơi riêng, rực rỡ, không còn chung một bãi đất nứt.

**Đã xong 26/12/2026.** Đủ 12 ảnh, và vẽ lại cả ba tờ tiền cảnh `near1` tới `near3`. Ảnh cũ ở `art-src/ref/*-ban-1.png`.

Bài học: đính kèm một tranh nền đã xong thì Codex chép luôn dãy đảo ở chân trời. Sáu ảnh (`suoi`, `hang`, `kiem`, `dam`, `kiep`, `thap`) phải trả lại vì vậy. Lần sau ghi rõ "no floating palaces on the horizon" và tả riêng chân trời từng nơi.

- **Vẽ:** `bg-nui`, `bg-rung`, `bg-suoi`, `bg-lo`, `bg-hang`, `bg-kiem`, `bg-dam`, `bg-lua`, `bg-cong`, `bg-kiep`, `bg-thap`, `bg-hanhtrinh`.
- **Tiền cảnh** (`near1` tới `near3`): phần lớn vẫn hợp. Ghép thử với nền mới, tờ nào lệch mới vẽ lại, nhiều nhất thêm 3 ảnh.
- **Code:** không. Bản đồ hành trình phải giữ đúng vị trí mười bãi trống, vì nút ải đặt cứng theo đó.
- **Xong khi:** chụp đủ mười ải, tháp và cảnh độ kiếp. Người, tên và số sát thương nổi rõ trên nền. Mười nút trên bản đồ hành trình nằm đúng bãi.

## Bước 3. Lên cảnh giới là nhìn thấy (2 ảnh)

**Đã xong 26/12/2026.** Ảnh: `halo-2` tới `halo-5` (số là cảnh giới lớn), `mount-kiem`, `mount-the`, `mount-phap`, `mount-y`. Chỗ đặt chân của từng đồ bay nằm ở `FOOTHOLD` trong `src/art.ts`.

**Sẽ thấy:**

- Từ Trúc Cơ, sau lưng đệ tử có vầng khí tượng trong trận và ở trang đệ tử. Mỗi cảnh giới lớn một kiểu: Trúc Cơ là vòng mây, Kết Đan là vòng kim đan, Nguyên Anh là đài sen, Hóa Thần là vòng nhật nguyệt.
- Từ Kết Đan, đệ tử thôi cưỡi mây mà bay bằng đồ riêng: Kiếm Tu đứng trên phi kiếm, Thể Tu trên khiên, Pháp Tu trên cuộn trục, Y Tu trên hồ lô.

**Vẽ:** `auras` (4 hình), `mounts` (4 hình).

**Code:**

- `scripts/slice-art.mjs`: thêm hai tờ. `art:check` tự kiểm theo.
- `src/game.ts`: một hàm đổi cấp ra cảnh giới lớn (0 tới 5). Không đổi luật, không thêm gì vào bản lưu.
- `src/scenes.ts`: đặt khí tượng sau người trong trận; chỗ gắn `prop-cloud` dưới chân thì chọn ảnh theo cấp và vai.
- `src/ui.ts`: khí tượng ở trang đệ tử và lúc báo đột phá thành công.
- Test: đủ 16 cấp ra đúng cảnh giới lớn.

**Xong khi:** thấy đủ bốn khí tượng và bốn đồ bay, kể cả khi đổi hướng, đi bí cảnh và giữ đảo. Bật giảm chuyển động thì khí tượng đứng yên.

## Bước 4. Tháp Trấn Yêu có luật riêng từng tầng (2 ảnh)

**Đã xong 26/12/2026.** Tầng nào nền nào nằm ở `towerField` trong `src/art.ts`. Ba nền tháp dùng chung tiền cảnh `near-thap`, `ru-thap`.

**Sẽ thấy:** leo tháp phải đổi đội theo tầng, không còn bấm một đội mãi.

| Tầng | Địa thế | Yêu ma | Tranh nền |
|---|---|---|---|
| 1 tới 10 | Không, như bây giờ | Ba loài cũ | `bg-thap` |
| 11 tới 20 | Mỗi tầng một địa thế, xoay vòng mười loại đang có | Thêm ba loài mới | `bg-thap` |
| 21 tới 40 | Như trên | Bậc hai (tranh đã có) | `bg-thap2`: tầng mây |
| 41 trở lên | Như trên | Bậc hai, đủ loài | `bg-thap3`: đỉnh trời sao |

- **Code:** `towerStage`, `towerEnemies`, `towerBout` trong `src/game.ts`; `startTower` trong `src/main.ts`; trang tháp trong `src/ui.ts` ghi địa thế tầng này. Bản lưu chỉ có số tầng nên không đổi.
- **Đây là đổi luật**, nên phải đo lại: cho máy leo tháp trước và sau. Mục tiêu là tầng dừng lại lệch không quá 3 tầng, và không đội nào đứng đầu ở mọi địa thế.
- Ba loài mới mới có bậc một. Bậc hai của chúng vẽ ở bước 5; trước lúc đó tầng 21 trở lên chỉ dùng ba loài cũ.

## Bước 5. Phần ba: Long Cung, ải 16 tới 20 (17 ảnh)

**Đã xong 26/12/2026.** Luật lấy nguyên từ nhánh `phan-ba` (`8b422bf`), nên khi commit thì không gộp nhánh đó thêm lần nữa. Mốc quà sao thứ năm là 50 sao, không phải 45: người đã đủ 45/45 sẽ không bao giờ vượt qua mốc 45 được nữa. Tờ có đồ đỏ thẫm phải khai trong `RED` ở `scripts/slice-art.mjs`, không thì bộ cắt khoét thủng.

**Truyện:** nối đúng câu cuối phần hai, chuồng gà thừa ra ba quả trứng. Hai quả nở ra gà, quả thứ ba nở ra rồng. Tiểu Hoa đã ấp nhầm trứng của Long Vương.

| Ải | Nơi | Tranh | Địa thế | Ý chính |
|---|---|---|---|---|
| 16 | Bến Biển Mây | `bg-ben` | Thủy triều (mới) | Lái đò đòi vé cho cả con rồng con |
| 17 | Rừng San Hô | `bg-sanho` | Rừng rậm | Cua Tinh tuần tra, đi ngang nên đuổi mãi không kịp |
| 18 | Tàu Đắm | `bg-taudam` | Hang vọng | Xà Yêu giữ kho báu, trong kho toàn hóa đơn |
| 19 | Vũ Môn | `bg-vumon` | Lôi vân | Cá chép xếp hàng đợi hóa rồng, số thứ tự 9981 |
| 20 | Long Cung | `bg-longcung` | Thủy triều | Đông Hải Long Vương đòi con, mà con lại gọi con gà là mẹ |

Đoạn kết: Long Vương ở lại ăn cơm, bếp phải kê thêm một cái chum.

**Địa thế mới, Thủy triều:** hiệp lẻ triều lên, đòn của Pháp Tu và Y Tu +20%; hiệp chẵn triều rút, đòn của Kiếm Tu và Thể Tu +20%. Chọn chiêu bằng tay sẽ có đất dùng.

**Cảnh giới địch dự kiến:** 12,8 · 13,3 · 13,8 · 14,3 · 14,7. Số này phải chỉnh lại sau khi đo.

**Vẽ:**

- 5 tranh nền ở bảng trên, 2 tờ tiền cảnh (`near9`, `near10`) và `bg-hanhtrinh3`.
- 6 tờ yêu ma bậc hai: `mon-bird2`, `mon-snake2`, `mon-crab2`, mỗi loài thêm một tờ `-hurt`.
- Long Vương: `mon-snake2-thuy-boss` và `-hurt`. Tên file theo loài rắn hệ Thủy, còn hình vẽ là rồng.
- `lands2`: biểu tượng Thủy triều.

**Code:**

- `src/game.ts`: 5 ải, địa thế mới trong `LANDS` và `fight()`, mốc quà sao thứ năm (45 sao; tổng thành 60).
- `src/story.ts`: 5 chương và một đoạn kết.
- `src/art.ts`, `src/ui.ts`: nơi mới và trang bản đồ hành trình thứ ba. `src/ui.ts` hiện chỉ biết hai trang.
- `scripts/slice-art.mjs`, `scripts/check-art.mjs`: tờ mới.

**Ba chỗ dễ làm hỏng bản lưu cũ:**

1. `FINALE` đang tính theo số ải, hiện ra chương 20. Thêm ải thì số 20 thành chương của ải 16, người đã xem kết phần hai sẽ mất chương đó. Phải giữ cố định 20 cho kết phần hai, chương mới đánh từ 21.
2. `duelLand` chọn sân theo số địa thế. Thêm một loại là chiến thư cũ đổi sân, nên danh sách sân khiêu chiến phải giữ mười loại cũ.
3. Người đã xong ải 15 phải thấy ải 16 mở ra ngay, không mất sao và quà đã nhận.

**Xong khi:** test cho cả ba chỗ trên đều đạt. Máy chơi 24 ván: thời gian tới ải 10 và 15 không đổi, và có số đo tới ải 20.

## Không làm trong chặng này

- **Vẽ lại 32 đệ tử theo tông mới.** Người hiện tại vẫn nổi và có duyên trên nền ngọc. Vẽ lại là 64 tờ, dễ mất mặt mũi quen thuộc.
- **Bùa chọn khi leo tháp, trang phục, cổ bảo, công trình thứ bảy.** Game đã nhiều hệ thống.
- **Bang hội, đấu trực tiếp, nạp tiền.** Cần máy chủ.
- **Đưa game lên một địa chỉ web để chơi trên điện thoại.** Làm được, nhưng là công khai ra ngoài nên cần bạn quyết riêng.

## Rủi ro

- **Nền rực quá thì nuốt mất người.** Prompt bắt nền nhạt hơn người, nét mảnh hơn. Vẽ `bg-san` và `bg-nui` trước, ghép vào trận xem được rồi mới vẽ hàng loạt.
- **Bước 4 và 5 đổi độ khó.** Phải đo trước và sau, không ước lượng.
- **Hai phiên cùng sửa một thư mục.** Mỗi lúc chỉ một phiên sửa code.
- **Ảnh gốc `sea.png` cũ chưa có trên Drive.** Chuyển vào `art-src/ref/sea-ban-1.png` trước khi vẽ đè. Mọi ảnh cũ khác cũng làm vậy.

## Cách vẽ và nghiệm thu

Codex vẽ, Claude nghiệm thu, Canva chỉ dự phòng. Ảnh nào lỗi thì trả lại kèm chỗ cần sửa. Mỗi ảnh xem ở cỡ thật trong game, không chỉ xem ảnh gốc.

Mọi prompt mở đầu bằng: `Use your image generation tool exactly once to create the image below. Do not write code, do not draw it any other way. If you have no image generation tool, answer only: NO IMAGE TOOL.`

### Khung chung cho tranh nền (bước 1, 2, 4, 5)

Đính kèm: 1 `isle-home.png`, 2 `bg-sung.png`, 3 bản cũ của chính ảnh đó. Ảnh chưa có bản cũ thì dùng `bg-may.png`.

```text
Pictures 1 and 2 are finished art of the game: match their materials, palette, ink outline, light and level of detail. Picture 3 only shows the correct camera, horizon height and empty foreground; do not copy its brown, dusty look.

Create a game background, landscape 3:2 (1536x1024 or larger), with no characters and no creatures.

PLACE: <mô tả trong bảng>
COMPOSITION, very important: camera at eye level, looking straight ahead. The floor starts at about 45% from the top and fills everything below it: wide, open, flat and empty, because ten characters will stand there. Keep the top 35% calm, because speech bubbles go there. Put the rich details at the far left and right edges and along the horizon, but nothing essential, because the sides may be cropped.
CONTRAST: softer and slightly paler than game characters, thinner outlines, floor calm and even in tone, so characters and small white numbers stand out.
MOOD: a lavish Chinese xianxia film. Clear luminous air, layered floating peaks, waterfalls and drifting clouds far away. No brown soil, no cracked beige stone, no rough planks.
STYLE: hand-painted 2D illustration for a Chinese xianxia sect-management game. Fine confident ink-brush outlines, dark warm ink #1E1B1A, rich watercolor and gouache shading with several tonal steps, light from the upper left. Polished top-tier commercial mobile-game quality. Original design: do not imitate any existing game, film or character.
AVOID: people, animals, monsters, text, letters, watermarks, frames, objects in the middle of the floor.
```

### Mô tả từng nơi, bước 1

| Ảnh | PLACE |
|---|---|
| `bg-san` | the front court of a heavenly sect: white jade paving with thin gold inlay, a grand hall with teal glazed roofs far back, blossoming trees; at the far right a small, slightly crooked chicken coop, at the far left a laundry line with a few robes, both comically humble beside the jade |
| `bg-dien` | inside the Great Hall: polished pale jade floor with soft reflections, vermilion pillars with gold clouds, silk curtains, tall open lattice doors showing a sea of clouds; one plain broom leaning at the far left |
| `bg-dem` | the same mountains at night: huge full moon, deep blue sky with stars, moonlit silver-blue jade terrace, glowing lanterns and pines at the edges |
| `bg-dai` | a round duelling arena of white jade on a cloud peak, inlaid gold ring far back, tall silk banners without writing, two bronze braziers at the sides |
| `bg-cho` | an immortal market street on a floating terrace: silk awnings in teal, coral and gold, jade shelves with crystals, herbs and porcelain, strings of glowing lanterns |
| `bg-quan` | inside a heavenly inn: celadon floor, carved vermilion railings, round moon window with waterfalls outside, a counter with porcelain wine jars and flower lamps at the far right |
| `bg-kho` | inside a treasure vault: pale jade floor, tall lacquer cabinets with gold fittings at both sides, floating jade shelves, soft turquoise light from crystals |
| `bg-sach` | inside a library of immortal scrolls: round shelves of white jade and dark teal lacquer at both sides, scrolls floating high up, a round window with clouds and light rays |
| `bg-chinh` | a triumphant sunrise court of the righteous path: white and gold palace far back, cranes' feathers and petals in the air, pale gold jade floor |
| `bg-ma` | a majestic demonic palace at crimson dusk: black and deep red lacquer, gold flames in tall braziers, polished dark red stone floor, elegant rather than dirty |

Ba ảnh phải vẽ lại lần hai. `bg-cho`: thêm bốn sạp nhỏ lùi về phía chân trời, hai dây đèn lồng, cái cân vàng. `bg-ma`: cây lá phong đỏ sẫm thay hoa trắng, sàn đen ánh rượu, trăng đỏ. `sea`: bỏ màu ngọc bích vì lẫn với cây trên đảo, dùng trắng ngọc và xanh da trời.

**`sea`**, đính kèm `isle-home.png` và `sea.png` cũ:

```text
Picture 1 is a floating island of the game that will hover above this image: match its palette and brushwork. Picture 2 is the old version, too beige and flat.

Create an even, repeatable texture of a heavenly sea of clouds seen from high above, landscape 3:2 (3072x2048 if possible). Soft layered cloud banks in pearl white and pale celadon, with clear gaps of luminous turquoise-blue sky below and a faint blush of peach light on a few crests. Same density, scale and brightness everywhere, because it is tiled and islands stand on it. Low contrast, soft brushwork, no strong outlines.
AVOID: islands, mountains, sun, moon, horizon, birds, one dominant big cloud, dark corners, vignette, text, watermarks, frames.
```

### Mô tả từng nơi, bước 2

| Ảnh | PLACE |
|---|---|
| `bg-nui` | a high meadow behind the sect: soft emerald grass with tiny white flowers, floating peaks and thin waterfalls far away, a small tiled chicken coop at the far left edge |
| `bg-rung` | a tall jade-green bamboo grove with light rays and floating glowing seeds, smooth mossy pale stone floor, a turquoise stream at the far right |
| `bg-suoi` | a shallow crystal spring between white rocks and lotus, stepped waterfalls far back, a wide smooth pale stone bank in front |
| `bg-lo` | an abandoned immortal kiln: a big domed kiln of celadon and red glazed bricks far back with a thin curl of smoke, maple trees in red, pale stone yard |
| `bg-hang` | a vast crystal cavern: turquoise and violet crystal columns at both sides, a stone throne far back, a mirror-smooth pale blue floor |
| `bg-kiem` | a sacred sword graveyard on a cloud plateau: giant ancient swords standing far back and at the edges, silver-blue light, pale marble floor |
| `bg-dam` | an enchanted poison marsh: luminous green mist, giant pale lotus leaves and twisted white trees at the edges, smooth dark teal stone floor, beautiful but dangerous |
| `bg-lua` | a volcano of the fire immortals: glowing lava falls far away, obsidian and gold pillars at the edges, polished dark basalt floor with a few thin orange veins, warm sky |
| `bg-cong` | the gate of yin and yang: a huge gate with one white and one black jade pillar and a violet swirl far back, two-tone marble floor, half day and half night sky |
| `bg-kiep` | a tribulation peak: a great spiral of violet-blue storm clouds with gold lightning far back, bronze lightning rods at the edges, pale blue-grey jade floor |
| `bg-thap` | inside a demon-sealing pagoda: round hall of dark teal lacquer and gold, glowing blank talismans and gold chains at the edges, jade lanterns, polished pale stone floor |

**`bg-hanhtrinh`** (đính kèm `isle-home.png`, `bg-hanhtrinh2.png` và bản cũ): vẽ lại đúng bố cục bản cũ, mười bãi trống giữ nguyên vị trí và cỡ, đổi sang chất liệu của `bg-hanhtrinh2`. Mười nơi trên đường lấy theo bảng này.

### Bước 3

Đính kèm `isle-home.png` và `spirits.png`. Cả hai tờ dùng nền hồng `#FF00FF` phẳng, viền sắc, không quầng sáng mờ. Độ trong suốt chỉnh trong code.

- **`auras`**, lưới 2x2, mỗi hình là một vòng đứng, giữa để trống: 1 a ring of curling white and celadon clouds; 2 a ring of nine golden pellets joined by thin gold flames; 3 a halo of layered white and turquoise lotus petals; 4 a great double ring with a gold sun and a silver moon and constellations of small stars.
- **`mounts`**, lưới 2x2, nhìn nghiêng 3/4, đầu quay sang trái như `prop-cloud`, mặt trên phẳng để đứng: 1 a long broad flying sword of silver and jade; 2 a large round golden shield lying flat; 3 an unrolled ivory scroll with jade rollers, no writing; 4 a big celadon gourd lying on its side with a red tassel.

### Bước 4

| Ảnh | PLACE |
|---|---|
| `bg-thap2` | a higher hall of the same pagoda, open to the sky: gold railings, clouds flowing in between teal lacquer pillars, floating blank talismans, pale jade floor |
| `bg-thap3` | the endless top of the pagoda: a round platform of dark blue crystal under a sky full of stars and a silver river of light, broken gold rings floating far away |

### Bước 5

| Ảnh | PLACE |
|---|---|
| `bg-ben` | a jade pier at the edge of the sea of clouds at dawn: moored cloud boats with silk sails at both edges, lantern posts, wide pale pier deck of white stone |
| `bg-sanho` | an underwater forest of giant coral in coral-red, gold and turquoise at both sides, light rays from above, smooth pearly sand floor |
| `bg-taudam` | the inside of a sunken treasure ship: curved lacquered ribs, scattered gold and pearls at the edges, turquoise light through a big hole, smooth pale deck |
| `bg-vumon` | the Dragon Gate: an enormous golden gate standing in a towering waterfall, storm light, wet polished pale stone terrace |
| `bg-longcung` | the throne hall of the dragon palace under the sea: mother-of-pearl pillars, coral chandeliers, a great shell throne far back, translucent turquoise floor |

- **Yêu ma bậc hai:** đính kèm tờ bậc một của đúng loài và `mon-beast2.png`. Giữ dáng, số con và thứ tự ô của tờ bậc một; thêm giáp vàng, lụa và trang sức như `mon-beast2`. Tờ `-hurt` đính kèm chính tờ bậc hai vừa đạt.
- **Long Vương:** a chubby, pompous azure dragon king in chibi proportions, imperial robe of teal and gold, crown with bead curtains, long whiskers, holding a baby rattle in one claw, facing the viewer's left. Khổ, nền và góc nhìn theo `mon-golem2-tho-boss.png`.
- **Tiền cảnh:** cách chia ô theo `near5` và `near6`; ba nơi đầu ở `near9`, hai nơi sau ở `near10`.
- **`bg-hanhtrinh3`:** cùng kiểu với `bg-hanhtrinh2`, năm bãi trống, đi từ bến mây xuống đáy biển.
- **`lands2`:** một biểu tượng sóng cuộn quanh mặt trăng, cùng nét với `lands.png`.
