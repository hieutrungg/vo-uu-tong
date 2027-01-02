# Kế hoạch tổng thể: âm thanh, chiêu thức, nội dung và tranh còn cần

Ngày lập: 26/12/2026. Trạng thái: **cả bảy chặng đã xong phần code và tranh (02/01/2027). Chỉ còn chờ bạn nối Vercel để đưa lên mạng.** Hai tính năng làm thêm nằm ở chặng 8.

Bản này nối sau `KE-HOACH-TIEP-THEO.md` (phần ba, Long Cung). Phần ba do hai phiên khác đang làm nên không nhắc lại ở đây.

## Game đang có gì, thiếu gì

| Mảng | Đã có | Còn thiếu |
|---|---|---|
| Tiếng trong trận | Nhạc trận, nhạc trùm, 9 tiếng dùng chung | Bốn vai nghe như nhau; ngũ hành không có tiếng; sét, độc, nổi giận mượn tiếng khác |
| Chiêu thức | 12 hình, quầng sáng, cầu phép | Nhất kiếm chỉ là vết chém to; Vạn pháp là năm cầu phép; đòn hệ Hỏa và hệ Thủy chỉ khác màu quầng |
| Nhạc ngoài trận | Một bài cho cả tông môn | Truyện, Phường Thị, độ kiếp, đoạn kết đều chung một bài |
| Về sau | 20 ải (khi phần ba xong), tháp vô tận, phi thăng | Khoảng giờ thứ 14 đệ tử chạm đỉnh, tháp đứng hẳn (số đo trong `KE-HOACH-CODE.md`) |
| Tháp | Ba nền, mười địa thế | Trùm tháp mượn trùm của ải, không có trùm riêng |

## Thứ tự

| Chặng | Việc | Tranh mới | Đổi luật? |
|---|---|---|---|
| 1 | Âm thanh chiến đấu | 0 | Không |
| 2 | Hiệu ứng chiêu thức | 2 tờ (12 hình) | Không |
| 3 | Nhạc và tiếng ngoài trận | 0 | Không |
| 4 | Trùm riêng của tháp | 8 | Không, chỉ đổi tranh và tên |
| 5 | Hai cảnh giới mới sau Hóa Thần | 2 tờ (4 hình) và 1 nền | **Có** |
| 6 | Phần bốn: Địa Phủ, ải 21 tới 25 | 11 | **Có** |
| 7 | Đưa lên điện thoại | 4 | Không |

Cộng lại 28 lần vẽ. Chặng 1 tới 4 không đụng luật nên làm lúc nào cũng được. Chặng 5 phải xong trước chặng 6, vì độ khó của ải 21 tới 25 dựa vào cảnh giới mới.

## Chặng 1. Âm thanh chiến đấu

**Đã xong 26/12/2026.** Tiếng ở `SFX` trong `src/audio.ts`; đòn nào là chiêu nào thì hỏi `moveOf` trong `src/strike.ts`.

Tất cả tổng hợp bằng code trong `src/audio.ts` như hiện nay, không thêm file nhạc, không vướng bản quyền.

**Mỗi chiêu một tiếng:**

| Vai | Đòn thường | Chiêu phụ | Tuyệt kỹ |
|---|---|---|---|
| Thể Tu | Đấm: trống trầm ngắn | Húc ngã: trống dồn, đất rung | Khiêu khích: chuông lớn |
| Kiếm Tu | Đâm: rít gió và thép | Quét kiếm: gió dài | Nhất kiếm: kiếm ngân, lặng một nhịp, rồi nổ |
| Pháp Tu | Phóng phép: đàn vút lên | Xuyên tâm: một nốt căng rồi xé | Vạn pháp: vuốt đàn, rồi mưa phép |
| Y Tu | Hồi máu: khánh nhẹ | Châm độc: ba mũi kim, sủi bọt | Hồi xuân: khánh và sáo |

**Mỗi hệ một tiếng khi trúng:** Kim là thép, Mộc là gỗ gãy, Thủy là nước bắn, Hỏa là lửa phụt, Thổ là đá vỡ.

**Việc khác:** sét, trúng độc, vận chiêu, nổi giận, đỡ thay, đòn khắc hệ và mở trận có tiếng riêng.

**Xong khi:** test sẵn có (không vỡ, không lách tách) đạt với mọi tiếng mới; lần đầu phát không làm khựng trận; chỉnh âm lượng và tắt tiếng vẫn đúng.

## Chặng 2. Hiệu ứng chiêu thức

**Đã xong 26/12/2026.** Codex vẽ hai tờ, đạt ngay lần đầu.

Hồi xuân chữa một người cũng đã phân biệt được với Hồi máu: diễn biến trận ghi `ult` cho tuyệt kỹ.

| Chiêu | Sẽ thấy |
|---|---|
| Đòn trúng của mọi vai | Hình ngũ hành của người đánh: vụn vàng, lá xoáy, nước bắn, lửa, đá vỡ |
| Đấm, Húc ngã | Vòng chấn động dưới chân; Húc ngã to hơn và nứt đất |
| Khiêu khích | Chuông vàng úp lên người |
| Quét kiếm | Một luồng kiếm khí quét ngang cả hàng |
| Nhất kiếm | Cự kiếm rơi từ trời xuống mục tiêu |
| Xuyên tâm | Tia sáng thẳng, xuyên từ người đánh tới mục tiêu |
| Vạn pháp | Trận đồ sáng dưới chân, phép rơi như mưa xuống từng địch |
| Châm độc | Ba mũi kim bay |
| Hồi máu, Hồi xuân | Đốm sáng xanh bay lên; Hồi xuân nở thêm đài sen |

Yêu ma cùng vai thì dùng chung hiệu ứng. Bật giảm chuyển động thì chỉ hiện hình, không rung, không mưa phép.

**Code:** lớp `BattleScene` trong `src/scenes.ts`, hai tờ mới trong `scripts/slice-art.mjs`. Không đổi luật, không đổi bản lưu.

**Xong khi:** xem đủ 12 chiêu trong game ở 1280x800 và 375x812; một trận không dài thêm quá một phần mười.

## Chặng 3. Nhạc và tiếng ngoài trận

**Đã xong 02/01/2027.** Chưa có tiếng chim theo giờ. Phần để chạy 10 phút xem bộ nhớ chưa đo.

- **Bốn bài mới** trong `arrange()`: truyện (chậm, sáo dẫn), Phường Thị và Tiên Sạn (vui, gõ phách), độ kiếp (trống dồn, chiêng), đoạn kết (đủ bè).
- **Nhạc trận đổi theo nơi:** cùng giai điệu, đổi nhạc cụ. Long Cung thêm chuông nước, Địa Phủ thêm cồng trầm.
- **Tiếng nơi chốn:** thác khi phóng gần đảo có thác, lửa ở Luyện Khí Phong, chim chỉ kêu ban ngày.
- **Code:** `src/audio.ts`, `src/comic.ts`, chỗ mở trang trong `src/ui.ts`. Thêm một thanh âm lượng thứ ba cho tiếng nơi chốn.
- **Xong khi:** đổi qua lại sáu trang không bị chồng bài; để chạy 10 phút không tăng bộ nhớ.

## Chặng 4. Trùm riêng của tháp

**Đã xong 02/01/2027.** Tỉ lệ thắng tầng 10, 20, 30, 40 trước là 33, 20, 11, 5 phần trăm, nay là 29, 25, 14, 10 phần trăm.

Bốn trùm canh tầng 10, 20, 30, 40, từ tầng 50 thì xoay vòng. Chỉ số như trùm hiện nay, chỉ đổi tranh, tên và câu chào.

| Tầng | Trùm | Tên file | Hình |
|---|---|---|---|
| 10 | Cua Tướng Quân | `mon-crab-kim-boss` | Cua vàng mặc giáp tướng, hai càng là hai thanh đao |
| 20 | Xà Hậu | `mon-snake-moc-boss` | Rắn xanh đội mũ phượng, quấn lụa |
| 30 | Ưng Đế | `mon-bird-hoa-boss` | Chim lửa mập, áo choàng lông |
| 40 | Oán Linh Thư Lại | `mon-ghost-thuy-boss` | Ma cầm sổ, đeo kính, mệt mỏi vì tăng ca |

Mỗi trùm thêm một ảnh `-hurt`, cộng 8 ảnh. **Code:** `towerEnemies` trong `src/game.ts`, danh sách trong `scripts/check-art.mjs`.

## Chặng 5. Hai cảnh giới mới

**Đã xong 02/01/2027**, gồm cả khí tượng, đồ bay và nền thiên kiếp. Cấp 21 tới vào khoảng giờ 29.

Đây là chỗ đáng làm nhất cho người chơi lâu, vì hiện hết giờ thứ 14 là hết việc.

- **Luyện Hư** (cấp 16 tới 18) và **Đại Thừa** (cấp 19 tới 21). Đỉnh cấp từ 15 lên 21.
- **Lên Đại Thừa phải chọn một đạo**, không đổi lại được: Công (tuyệt kỹ mạnh hơn), Thủ (đỡ thay nhiều hơn), Tâm (đồng đội hồi máu theo). Như vậy hai đệ tử cùng vai cuối game vẫn khác nhau.
- **Thấy được:** khí tượng mới, đồ bay có ánh vàng, thiên kiếp có nền riêng.
- **Code:** `REALMS`, `expNeed`, tỉ lệ thiên kiếp trong `src/game.ts`; `haloName` và `mount` trong `src/art.ts`.

**Ba chỗ dễ hỏng:**

1. Đệ tử đã chạm đỉnh trong bản lưu cũ có tu vi bằng 0, phải bắt đầu tích lại bình thường từ cấp 15.
2. `src/duel.ts` kiểm cấp theo `MAX_LEVEL`. Mã chiến thư mới gửi cho người chơi bản cũ sẽ bị báo sai, nên lúc đó phải báo "bản game của bạn cũ hơn".
3. Đạo của đệ tử phải nằm ở cuối mã chiến thư và thiếu được, như cách vũ khí đang làm.

**Xong khi:** máy chơi 24 ván, thời gian tới ải 10, 15, 20 không đổi; đệ tử đầu tiên tới Đại Thừa đỉnh vào khoảng giờ 30 tới 40; ba đạo đều có đội dùng.

## Chặng 6. Phần bốn: Địa Phủ

**Đã xong 02/01/2027.** Máy chơi 18 ván, mốc giữa: xong ải 20 ở phút 215, ải 25 ở phút 1422 (gần 24 giờ).

**Truyện:** từ ngày bếp thêm một cái chum, mùi cơm bay xuống tận Hoàng Tuyền. Ma không chịu uống canh Mạnh Bà nữa, đòi ăn cơm Bếp Thúc rồi mới đi đầu thai. Địa Phủ tắc nghẽn, Diêm Vương gửi trát đòi người.

| Ải | Nơi | Tranh | Địa thế | Ý chính |
|---|---|---|---|---|
| 21 | Bến Vong Xuyên | `bg-vongxuyen` | Thủy triều | Người lái đò gặp lại lái đò ở Bến Biển Mây, hai bên cãi giá vé |
| 22 | Đồi Bỉ Ngạn | `bg-bingan` | Huyết nguyệt | Oán Linh đi dã ngoại, trải chiếu chờ cơm |
| 23 | Cầu Nại Hà | `bg-naiha` | Canh quên (mới) | Mạnh Bà ế hàng, bắt cả đội uống thử |
| 24 | Thư Khố Sinh Tử | `bg-sinhtu` | Bùa trấn | Sổ sinh tử ghi nhầm tên Tiểu Hoa thành Tông Sư |
| 25 | Điện Diêm La | `bg-diemla` | Canh quên | Diêm Vương xử án, bị cáo là một nồi cơm |

Đoạn kết: Mạnh Bà học nấu cơm, Bếp Thúc học nấu canh. Không ai nhớ công thức.

**Địa thế mới, Canh quên:** cuối mỗi ba hiệp, mọi khiêu khích, độc và vận chiêu trên sân bị xóa. Đội dựa vào độc hoặc Thể Tu khiêu khích phải đổi cách đánh.

**Mốc sao mới:** 65 sao. Phải cao hơn 60, vì quà chỉ trao lúc vừa vượt mốc.

**Hai chỗ dễ hỏng, cả hai đã gặp ở phần ba:**

1. `SEA_ENDING` đang tính theo số ải. Thêm ải thì ải 21 trùng đúng mã 26 của kết phần ba. Phải đóng cứng 26 và cho chương mới đánh từ 27.
2. `src/main.ts` chiếu kết phần ba khi vượt hết mọi ải. Phải đổi thành khi xong ải 20.

**Tranh (11):** 5 nền, 2 tờ tiền cảnh, `bg-hanhtrinh4`, trùm Diêm Vương (`mon-ghost2-kim-boss` và `-hurt`), biểu tượng Canh quên. Mạnh Bà dùng lại tranh khách `guest-ba`.

## Chặng 7. Đưa lên điện thoại

**Đã xong phần code 02/01/2027:** cài được từ trình duyệt, tải sẵn cả game để chơi khi mất mạng, sao lưu và nạp lại tông môn trong trang Cài đặt. Đã thử tắt máy chủ rồi mở lại bằng Chrome. Chưa thử trên điện thoại thật. Ảnh bìa (`og:image`) dùng đường dẫn tương đối, có tên miền thì đổi.

- Cài được từ trình duyệt và chơi khi mất mạng.
- Cần **bạn quyết**: có công khai không và đặt ở đâu. Phiên "Vercel hay Render cho game" đang xem phần đặt ở đâu.
- Tranh đang nặng 44 MB. Chỉ nên tải trước tranh tông môn và ải kế tiếp, phần còn lại tải dần.
- **Tranh (4):** biểu tượng ứng dụng 1024x1024, màn hình chờ dọc và ngang, ảnh bìa 1200x630.

## Chặng 8. Làm thêm

**Đã xong 02/01/2027.**

- **Bia Công Đức** (`FEATS` trong `src/game.ts`): 16 mục, 47 bậc, phi thăng không mất. Chỉ thưởng linh thạch và linh thảo; thử thưởng thêm đan dược thì tới ải 20 nhanh gấp đôi.
- **Đại Hội** (`meetBout`): mở sau ải 5, mỗi tuần một luật và một địa thế, năm vòng, thắng hết thì có cúp, một pháp bảo và ba nguyên liệu. Vừa qua ải thì vòng cuối thắng khoảng một nửa số trận, riêng luật "Cấm đỡ hộ" và các ải phần bốn khó hơn hẳn.

## Danh sách tranh cần vẽ

| Chặng | Tên | Khổ | Số lần vẽ |
|---|---|---|---|
| 2 | `effects3`, `effects4` | lưới 3x2, 1536x1024, nền hồng | 2 |
| 4 | `mon-crab-kim-boss`, `mon-snake-moc-boss`, `mon-bird-hoa-boss`, `mon-ghost-thuy-boss`, mỗi con thêm `-hurt` | như `mon-golem-tho-boss` | 8 |
| 5 | `auras2`, `mounts2` | lưới 2x1, nền hồng | 2 |
| 5 | `bg-kiep2` | 3:2 | 1 |
| 6 | `bg-vongxuyen`, `bg-bingan`, `bg-naiha`, `bg-sinhtu`, `bg-diemla` | 3:2 | 5 |
| 6 | `near11`, `near12` | như `near9`, `near10` | 2 |
| 6 | `bg-hanhtrinh4` | như `bg-hanhtrinh3` | 1 |
| 6 | `mon-ghost2-kim-boss`, `-hurt` | như `mon-golem2-tho-boss` | 2 |
| 6 | `lands3` | như `lands2` | 1 |
| 7 | `app-icon`, `cho-doc`, `cho-ngang`, `bia` | 1:1, 9:16, 16:9, 1200x630 | 4 |

## Prompt

Codex vẽ, Claude nghiệm thu. Mọi prompt mở đầu bằng: `Use your image generation tool exactly once to create the image below. Do not write code, do not draw it any other way. If you have no image generation tool, answer only: NO IMAGE TOOL.`

### Chặng 2: hai tờ hiệu ứng

Đính kèm `effects.png` và `effects2.png`.

```text
Pictures 1 and 2 are finished effect sheets of the game. Match their ink outline, brush texture, shading and size inside each cell exactly.

Create one sprite sheet, landscape 1536x1024, a strict 3 columns by 2 rows grid. One separate effect centered in each cell, filling about 80% of it, never touching the cell border or its neighbours.
BACKGROUND: perfectly flat pure magenta #FF00FF everywhere, also inside gaps and rings. No glow, haze, gradient or shadow on the background. No pink or purple in the effects.
STYLE: hand-painted 2D game effects for a Chinese xianxia game, confident dark ink outlines #1E1B1A, rich gouache shading, crisp hard edges.
CELLS, in reading order: <sáu mô tả>
AVOID: characters, hands, text, letters, frames, grid lines, watermarks.
```

- **`effects3`:** 1 a burst of sharp golden metal shards and sparks flying outward; 2 a whirl of fresh green leaves and two curling vines bursting outward; 3 a crown-shaped splash of turquoise water with droplets; 4 a burst of red-orange flame with a pale yellow heart, tongues flying outward; 5 a burst of ochre rock chunks and dust thrown upward; 6 a round magic array seen straight from above, thin pale gold double ring with eight simple trigram-like bars and cloud curls, empty gaps, no writing.
- **`effects4`:** 1 one giant ornate jade-and-silver sword pointing straight down, vertical, filling the cell height; 2 one wide flat crescent of silver-blue sword energy sweeping horizontally; 3 three thin silver needles flying to the right in parallel, green poison tips, short speed trails; 4 an open lotus flower of pale jade and white petals seen from a low front angle; 5 a flat oval shockwave ring on the ground seen in perspective, ochre dust and small stones, empty centre, cracks at the rim; 6 a large golden bronze temple bell seen from the front, cloud ornaments, no writing.

### Chặng 4: trùm tháp

Đính kèm `mon-golem-tho-boss.png` (khổ, nền, hướng nhìn) và tờ thường của đúng loài. Dùng khung prompt trùm trong `KE-HOACH-DO-HOA-2.md`, thay mô tả bằng cột "Hình" ở bảng chặng 4. Ảnh `-hurt` đính kèm chính ảnh vừa đạt.

### Chặng 5

- **`auras2`** (đính kèm `auras.png`), lưới 2x1: 1 a ring of drifting translucent white jade shards and thin star orbits; 2 a grand ring of golden clouds, five small coloured pearls of the five elements and a phoenix-feather rim.
- **`mounts2`** (đính kèm `mounts.png`), lưới 2x1, mặt trên phẳng: 1 a small floating jade lotus platform; 2 a golden cloud chariot deck without wheels.
- **`bg-kiep2`**, khung nền chung: a tribulation platform above the clouds, nine rings of golden lightning turning in a deep indigo sky, white jade floor with fine gold inlay.

### Chặng 6

Khung nền chung lấy ở `KE-HOACH-TIEP-THEO.md`. Địa Phủ phải **đẹp và sang**, không u ám bẩn thỉu.

| Ảnh | PLACE |
|---|---|
| `bg-vongxuyen` | a wide calm river of the underworld glowing soft teal under a violet night sky, hundreds of floating lotus lamps, silk-roofed ferry boats at both edges, pale jade quay |
| `bg-bingan` | a hill of endless crimson spider lilies under a huge rose-gold moon, white stone lanterns at the edges, smooth pale stone clearing |
| `bg-naiha` | a grand arched bridge of white jade crossing glowing mist far back, a small elegant soup pavilion with a steaming porcelain pot at the far right, pale jade square |
| `bg-sinhtu` | an immense library of the dead: towering black lacquer and gold shelves, blank scrolls and ledgers floating in soft blue light, polished dark jade floor |
| `bg-diemla` | the throne hall of the underworld king: black jade pillars with gold dragons, ghostly blue flames in tall braziers, a huge judge's desk far back, mirror-like dark teal floor |

- **Diêm Vương** (`mon-ghost2-kim-boss`): a chubby, overworked king of the underworld in chibi proportions, black and gold judge robe, tall official hat with bead curtains, thick beard, dark circles under the eyes, a rice bowl hidden behind a big brush, facing the viewer's left.
- **`lands3`:** một bát canh bốc khói cong thành dấu hỏi, cùng nét với `lands.png`.
- **`near11`, `near12`:** cách chia ô theo `near9` và `near10`; ba nơi đầu ở `near11`, hai nơi sau ở `near12`.
- **`bg-hanhtrinh4`:** cùng kiểu `bg-hanhtrinh3`, năm bãi trống, đi từ bến sông lên điện.

### Chặng 7

Đính kèm `style.png` và `isle-home.png`. Biểu tượng ứng dụng: một đảo ngọc nhỏ trên mây với chuồng gà lệch, bố cục gọn trong vòng tròn giữa, không chữ. Hai màn chờ và ảnh bìa: toàn cảnh quần đảo lúc bình minh, chừa khoảng trống phía trên để ghép tên game bằng code.

## Không làm

- **Lồng tiếng.** Hợp giọng hài thì cần người thật; giọng máy dễ làm hỏng chuyện cười.
- **Trang phục, bang hội, đấu trực tiếp, nạp tiền.** Lý do cũ vẫn đúng: thêm rối hoặc cần máy chủ.
- **Vẽ lại 32 đệ tử.**

## Rủi ro

- **Chặng 5 và 6 đổi độ khó.** Phải cho máy chơi đo trước và sau.
- **Nhiều phiên cùng một thư mục.** Mỗi chặng chỉ một phiên sửa code, mỗi chặng một commit.
- **Trận dài ra vì hiệu ứng.** Hiệu ứng phải chạy chồng lên động tác sẵn có, không nối thêm vào sau.
