# Kế hoạch: đệ tử cưỡi mây bay qua lại giữa các đảo

Ngày lập: 25/12/2026. Trạng thái: **xong cả ba bước.** Không phải vẽ thêm tranh.

## Map đang thế nào

- Bản đồ 11400x7600, có 23 đảo (`ISLES` trong `src/art.ts`): đảo chính, đảo Đại Điện, 6 đảo có chức năng, 15 đảo để ngắm.
- Đệ tử chỉ ở đảo chính. Người rảnh đi dạo trong sân giữa (`COURT`), người có việc đi bộ theo `ROUTES` tới mỏ, ruộng, lò đan. 22 đảo còn lại không có ai.
- Ngắm toàn cảnh thì mỗi người chỉ cao khoảng 9 điểm ảnh, bay qua lại cũng khó thấy nếu không phóng to lên.
- Các đảo khác bồng bềnh lên xuống 9 đơn vị, đảo chính đứng yên. Người đứng trên đảo khác phải nhấp nhô cùng đảo.
- Đã có sẵn đám mây `prop-cloud`, đầu mây bên trái, đuôi bên phải. Ghép thử dưới chân đệ tử thấy hợp.

## Sẽ thấy gì trong game

1. Người rảnh nghỉ xong thì có lúc đi dạo tiếp, có lúc gọi mây bay sang đảo khác, dạo ở đó một lát rồi bay tiếp hoặc về nhà.
2. Cất cánh: mây hiện dần dưới chân, người nhấc lên, bóng dưới đất mờ đi. Hạ cánh thì ngược lại.
3. Đang bay thì đứng yên trên mây, người hơi nghiêng về phía trước, mây quay đầu theo hướng bay.
4. Giao việc thì đang ở đâu cũng bay thẳng tới chỗ làm, tới nơi thì đứng làm, trên đầu có bảng nhỏ "Đang tới..." rồi "Khai khoáng". Cho nghỉ thì bay về sân. (Sửa ngày 26/12, trước đó là đi bộ theo `ROUTES`, giờ đã bỏ.)
5. Đi dạo trong cùng một đảo thì vẫn đi bộ.
6. Đi bí cảnh thì bay tới Cổng Bí Cảnh, lên bậc rồi tan vào vòng xoáy; lúc về thì hiện ra ở cổng, xuống bậc rồi bay về sân hoặc chỗ làm (`GATE` trong `src/art.ts`).

## Con số

| Mục | Giá trị | Lý do |
|---|---|---|
| Tốc độ bay | 420 đơn vị/giây | Đi bộ là 55 tới 110. Từ sân giữa tới Tháp Trấn Yêu mất khoảng 9 giây, đảo xa nhất khoảng 13 giây |
| Độ cao khi bay | 70 đơn vị, lên xuống trong 1 giây | Gần bằng một thân người (86) |
| Ở nhà, nghỉ xong | 25% bay đi | |
| Ở đảo khác, nghỉ xong | 50% bay đi: một nửa về nhà, một nửa sang đảo khác | Tính ra khoảng một nửa số người rảnh ở nhà, sân giữa không bị trống |
| Mây dưới chân | khung 110x110, gốc (0,5; 0,756) | Mây chỉ chiếm 180/480 phía dưới khung ảnh |
| Phóng to khi nhìn xa | `clamp(0.3 / zoom, 1, 3)`, chỉ lúc đang bay | Toàn cảnh thấy người cao khoảng 27 điểm ảnh thay vì 9 |

## Chỗ đáp

Mỗi tranh đảo một dải ngang, người đáp và đi dạo trong dải đó: tâm ngang, tâm dọc, nửa bề rộng, tính theo phần của cạnh tranh. Đã ghép người đúng tỉ lệ lên từng tranh để đo.

| Tranh | Chỗ | Dải |
|---|---|---|
| hall | sân trước Đại Điện | 0,50 · 0,35 · 0,13 |
| thap | sân bên trái chân tháp | 0,42 · 0,555 · 0,05 |
| cong | trước cổng xoáy | 0,48 · 0,46 · 0,07 |
| dai | giữa võ đài | 0,50 · 0,38 · 0,20 |
| kho | dưới bậc cửa kho | 0,48 · 0,535 · 0,04 |
| thang | mặt đài ngọc | 0,50 · 0,27 · 0,08 |
| sach | đầu bậc thang | 0,42 · 0,575 · 0,05 |
| ho | bờ hồ phía sau | 0,50 · 0,175 · 0,10 |
| ruong | bờ cỏ bên trái | 0,36 · 0,51 · 0,04 |
| mai | bãi cỏ trước cầu | 0,42 · 0,50 · 0,14 |
| truc | lối vào chòi | 0,55 · 0,535 · 0,06 |
| tung | gốc tùng | 0,70 · 0,49 · 0,08 |

`nui` không có chỗ phẳng nên bỏ qua. Vậy có 19 đảo để bay tới. Đảo lật ngang (`flip`) thì tâm ngang đổi thành `1 - x`.

## Ba bước

### Bước 1. Bay được giữa các đảo

- `src/art.ts`: thêm bảng `GROUNDS` như trên, cạnh `FALLS`.
- `src/flight.ts` (mới, không dính Phaser nên test được): chọn đảo tiếp theo và ghép đường đi.
- `src/scenes.ts`:
  - `Spot` thêm `fly?: true`. Đường đi vẫn là danh sách `path` đang có, chặng nào có cờ này thì bay.
  - `Actor` thêm `isle` (đảo đang ở hoặc đang bay tới), `lift` (0 là chạm đất, 1 là đang bay) và `cloud`.
  - `stroll` nhận đảo: đảo chính dùng `COURT`, đảo khác dùng `GROUNDS`.
  - `update`: gần tới nơi thì `lift` về 0. Độ cao, bóng, độ rõ của mây và độ nghiêng đều tính từ `lift`. Khi bay thì lớp vẽ nâng lên trên nhà cửa, dưới sương.
  - Trên đảo khác thì cộng nhịp bồng bềnh của đảo. Gom công thức đang nằm trong `floats` thành một hàm dùng chung.
  - Mây nạp bằng `ensure(this, 'prop-cloud', 256, 256)`. Cỡ này là lũy thừa của 2 nên nhìn xa không bị răng cưa như mấy đám mây nền bây giờ.
- **Xong khi:** nhìn thấy một người cất cánh, bay, đáp xuống đúng bãi, đi dạo rồi bay về.

### Bước 2. Khớp với giao việc và bí cảnh

- `sync`: người đang ở đảo khác hoặc đang bay mà được giao việc thì đường đi là bay về sân, rồi `ROUTES`, rồi chỗ làm. Nếu bỏ qua chỗ này, họ sẽ đi bộ xuyên qua trời.
- `sync`: khi đệ tử rời tông môn hoặc đi bí cảnh thì xóa cả mây, kẻo mây ở lại lơ lửng.
- Bong bóng thoại đi theo hình người, không theo điểm dưới đất.
- `src/flight.test.ts`: ở đảo khác nhận việc thì chặng đầu là bay về; đang ở nhà nhận việc thì không bay; đang bay về nhà mà nhận việc thì vẫn bay nốt.
- **Xong khi:** giao việc lúc đang ở đảo khác, lúc đang bay và lúc ở nhà đều tới đúng chỗ làm.

### Bước 3. Nhìn từ xa và soát lại

- Phóng to người đang bay khi nhìn toàn cảnh.
- Máy bật giảm chuyển động thì đệ tử không bay, chỉ đi bộ ở đảo chính như bây giờ.
- Bấm vào người đang bay hoặc đứng ở đảo khác vẫn mở đúng trang đệ tử, bấm chỗ khác trên đảo vẫn mở trang của đảo.
- Xem ở 1280x800 và 375x812, đánh một trận rồi quay lại map, chạy `npm test` và `npm run build`.

## Không làm trong đợt này

- Phi kiếm cho Kiếm Tu, mây đổi màu theo hệ, vệt mây phía sau.
- Vị trí bay không lưu lại. Mở lại game thì mọi người ở đảo chính, như bây giờ.

## Đã kiểm

- Cất cánh, bay, đáp ở Tháp Trấn Yêu; giao việc lúc đang bay, đổi việc lần nữa khi đang bay, giao việc lúc ở đảo khác: đều tới đúng chỗ làm.
- Người đi bí cảnh giữa lúc bay thì hình, bóng, mây và đồ nghề đều được xóa. Map ngủ rồi thức lại (như khi vào trận) thì bay tiếp từ chỗ cũ.
- Bấm vào người đang bay hay đứng ở đảo khác đều mở đúng trang. Bật giảm chuyển động thì không ai bay.
- Các số tốc độ, tỉ lệ bay nằm ở `FLY_SPEED`, `FLY_HIGH`, `FLY_LAND` trong `src/scenes.ts` và hàm `wander` trong `src/flight.ts`.
