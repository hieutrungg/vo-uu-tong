# Kế hoạch code: tháp, cảnh giới, phần ba

Ngày lập: 26/12/2026. Trạng thái: **đợt 1 và 3a đã xong.** 3a nằm trên nhánh `phan-ba`, không gộp vào `main` trước khi xong 3b.

Đây là phần code của `KE-HOACH-TIEP-THEO.md` (bước 3, 4, 5), đã đối chiếu với code ở commit `82a2e68`. Tranh, prompt và cốt truyện vẫn theo bản đó. Chỗ nào hai bản khác nhau thì theo bản này.

Bước 0 đã xong: Yêu Ma Công Sơn đã commit, 72 test đạt, build đạt. Bước 1 đang do phiên "KE-HOACH-DO-HOA hình ảnh tiếp theo" làm, gồm cả `src/style.css` và màu nền trong `src/main.ts`.

## Thứ tự

| Đợt | Việc | Cần tranh mới? | Bắt đầu được khi |
|---|---|---|---|
| 1 | Tháp Trấn Yêu có địa thế | Không | Đã xong |
| 2 | Lên cảnh giới là nhìn thấy | `auras`, `mounts` | Có hai tờ tranh |
| 3a | Phần ba: luật, bản lưu, đo độ khó | Không | Xong đợt 1, và phiên vẽ đã commit `src/main.ts` |
| 3b | Phần ba: gắn tranh và truyện | 17 ảnh | Xong 3a |

Đợt 2 không dính tới đợt 3, tranh về lúc nào thì làm lúc đó. Mỗi đợt một commit.

## Kế hoạch cũ sai hoặc thiếu ở đâu

1. **Thiếu tranh thủ lĩnh bậc hai.** Kế hoạch cũ ghi tầng 21 trở lên dùng yêu ma bậc hai "tranh đã có". Cửu Vĩ Ma Tôn không có bản bậc hai, nên tầng 30, 40, 50 sẽ mất hình. Cách xử lý: các tầng đó giữ cả đội bậc một.
2. **`bg-thap2`, `bg-thap3` thiếu tiền cảnh.** Game lấy tên tiền cảnh từ tên nền, nên sẽ đi tìm `near-thap2` không tồn tại. Cách xử lý: cho hai nền này dùng chung tiền cảnh của `bg-thap`.
3. **Kết phần hai sẽ bị dời.** Ngoài mã chương, `src/main.ts:119` còn chờ vượt hết mọi ải mới chiếu đoạn kết. Thêm ải 16 tới 20 thì người vừa xong ải 15 không thấy kết phần hai.
4. **Địa thế Thủy triều làm hỏng test tranh.** Test bắt mỗi địa thế có nền trùng tên, vì khiêu chiến dùng nền đó. Thủy triều không vào sân khiêu chiến nên test phải xét theo danh sách sân khiêu chiến.
5. **Ải 20 ở mức 14,7 có thể quá sức.** Cho máy chơi bốn ván, mỗi ván 40 giờ: đệ tử đều chạm đỉnh cấp 15 và tháp đứng hẳn từ khoảng giờ thứ 14, ba ván ở tầng 64, một ván ở tầng 59. Ván kém nhất kẹt đúng thủ lĩnh mức 14,8. Vậy ải 20 nên bắt đầu đo từ 14,0.

## Đợt 1. Tháp có địa thế

**Người chơi thấy:** từ tầng 11, trang tháp ghi địa thế của tầng, và gặp thêm Ưng Yêu, Xà Yêu, Cua Tinh. Từ tầng 21 gặp yêu ma bậc hai.

- `src/game.ts`
  - Thêm `towerLand(floor)`: dưới tầng 11 không có; từ tầng 11 xoay vòng mười địa thế, mỗi mười tầng lệch đi ba bước. Không lệch thì thủ lĩnh tầng 15, 25, 35 luôn gặp cùng một địa thế.
  - `towerBout` truyền địa thế này vào `engage` (hiện đang là `undefined`).
  - `towerEnemies`: tầng 11 tới 20 xen kẽ loài mới; từ tầng 21 là bậc hai, trừ tầng có Ma Tôn.
  - Đoạn đổi loài trong `siegeFoes` tách ra thành một hàm dùng chung cho công sơn và tháp.
- `src/ui.ts`: trang tháp thêm `landBox`, có sẵn.
- `src/main.ts`: không sửa. Trận đánh đã tự lấy địa thế từ `bout`, nền giữ `bg-thap` cho tới khi có tranh mới.
- Bản lưu: không đổi.

Loài mới và bậc hai chỉ khác tranh và tên, cùng chiêu, cùng chỉ số. **Chỉ địa thế làm đổi độ khó.** Đo thử trên bốn đội cuối phần hai, tầng cao nhất còn thắng một nửa số trận chỉ lệch từ -2 tới +5 so với không có địa thế.

**Xong khi:**

- Test: mười tầng đầu không có địa thế; mười tầng liền nhau đủ mười địa thế; cùng một thủ lĩnh gặp địa thế khác nhau; mọi yêu ma ở 100 tầng đầu đều có tranh.
- Đo lại: tầng dừng sau 14 giờ ở giữa lệch không quá 5 so với 64. Bỏ mốc "3 tầng" của kế hoạch cũ, vì hiện mọi ván đều dừng ở tầng thủ lĩnh, tức là nhảy từng nấc 5.
- Không một kiểu đội nào đứng đầu ở mọi địa thế.
- Mở game xem trang tháp và một trận ở tầng 11, 21, 30.

**Kết quả đo** (60 ván trước, 60 ván sau, mỗi ván 14 giờ): tầng dừng ở giữa 64 còn 63; mười phần trăm ván kém nhất 59 còn 56. Số ván dừng dưới tầng 54 là 1 trước và 3 sau, nên mốc "không ván nào dưới 54" ban đầu đã bỏ, vì bản cũ cũng không đạt. Thời gian tới ải 10 và 15 ở giữa không đổi (38 và 139 phút). Có một ván sau khi sửa chưa xong ải 15 trong 14 giờ. Năm địa thế hợp nhất với một Thể, ba Pháp, một Y; năm địa thế còn lại hợp đội khác.

## Đợt 2. Lên cảnh giới là nhìn thấy

- `scripts/slice-art.mjs`: hai tờ `auras`, `mounts` vào `GRIDS`. `art:check` tự kiểm theo.
- `src/game.ts`: một hàm đổi cấp ra cảnh giới lớn, `Math.ceil(level / 3)`, ra 0 tới 5.
- `src/scenes.ts`
  - Trong trận: thêm ảnh khí tượng sau lưng người. Tên `aura` đã dùng cho vòng màu dưới chân, nên gọi là `halo`. Phải ẩn cùng lúc với các phần khác khi người gục.
  - Trên bản đồ: chỗ gắn `prop-cloud` cho đệ tử chọn ảnh theo cấp và vai, và đổi ngay khi người đó đột phá. Mây khói và mây của yêu ma giữ nguyên. Mỗi đồ bay phải đo lại điểm đặt chân.
- `src/ui.ts`: khí tượng ở trang đệ tử và lúc báo đột phá thành công.

**Xong khi:** test đủ 16 cấp; xem bốn khí tượng và bốn đồ bay trong game, cả khi quay mặt, giữ đảo, đi bí cảnh; bật giảm chuyển động thì đứng yên.

## Đợt 3a. Phần ba: luật trước, tranh sau

Chốt đội hình và độ khó trước khi vẽ, để không phải vẽ lại 17 ảnh. Phần này nằm trên nhánh riêng, chưa gộp vào `main` khi chưa có tranh.

1. **Khóa bản lưu, viết test trước:**
   - Kết phần hai giữ cố định chương 20. Ải 16 tới 20 là chương 21 tới 25, kết phần ba là 26.
   - `src/main.ts`: kết phần hai chiếu khi xong ải 15, kết phần ba khi xong ải 20.
   - Sân khiêu chiến giữ cố định mười địa thế cũ, đúng thứ tự cũ, để chiến thư cũ không đổi sân.
   - Bản lưu đã xong ải 15 thấy ải 16 mở ngay, còn nguyên sao và quà.
2. **Thủy triều** trong `LANDS` và `fight()`: hiệp lẻ đòn của Pháp Tu và Y Tu +20%, hiệp chẵn đòn của Kiếm Tu và Thể Tu +20%.
3. **Năm ải** trong `STAGES`, thêm mốc quà **50 sao**, không phải 45: quà chỉ trao lúc vừa vượt mốc, nên ai đã đủ 45/45 sao sẽ mất quà. Mức đã chốt: 13,4 · 13,6 · 14,4 · 14,5 · 14,5.
4. **Sửa test đang chạy theo tổng số ải:** test "phần hai dài hơn phần một" phải cố định 15 ải, và thêm test riêng cho phần ba.

**Xong khi:** các test trên đạt; máy chơi 24 ván, thời gian tới ải 10 và 15 không đổi, và ít nhất 22 ván vượt được ải 20 trong 14 giờ.

**Kết quả đo:** mức dự kiến ban đầu quá dễ, cả năm ải qua trong 12 phút. Với mức đã chốt, 113 trên 120 ván qua ải 20 trong 14 giờ (94%), phần ba dài khoảng 70 phút ở ván giữa. Thời gian tới ải 10, ải 15 và tầng tháp không đổi. Mỗi ải hợp một đội riêng: ải 16 ba Kiếm, ải 17 hai Thể hai Pháp, ải 18 hai Thể ba Kiếm, ải 19 hai Pháp hai Y, ải 20 ba Pháp.

**Đội hình địch đã chốt, vẽ theo đây.** Chỉ cần tranh bậc hai cho các con này:

| Loài | Hệ dùng trong ải 16 tới 20 |
|---|---|
| Ưng Yêu | Thổ, Thủy, Mộc |
| Xà Yêu | Mộc, Thủy, Kim, Thổ, Hỏa |
| Cua Tinh | Thủy, Hỏa, Kim, Thổ |
| Đông Hải Long Vương | Thủy, tên file `mon-snake2-thuy-boss` |

## Đợt 3b. Gắn tranh và truyện

**Chưa có đợt này thì vượt xong ải 15 game sẽ lỗi**, vì ải 16 chưa có truyện, nền và chỗ đứng trên bản đồ. Test truyện hiện chỉ kiểm tới kết phần hai (`FINALE`), phải đổi thành `SEA_ENDING`.

- `src/story.ts`: năm chương và đoạn kết, mỗi chương bốn khung như các chương cũ.
- `src/art.ts`: năm nơi mới, năm điểm trên bản đồ thứ ba.
- `src/ui.ts`: trang ải đang chỉ biết hai bản đồ (`far`), đổi thành ba, có nút qua lại.
- `scripts/slice-art.mjs`, `scripts/check-art.mjs`: các tờ mới, gồm Long Vương và biểu tượng Thủy triều.
- Có bậc hai của ba loài mới thì tháp từ tầng 21 dùng luôn.

**Xong khi:** `npm test` và `npm run build` đạt, chơi thử cả năm ải ở 1280x800 và 375x812.

## Tránh giẫm chân phiên vẽ

Phiên vẽ đang giữ `src/style.css`, `src/main.ts` và ảnh trong `src/assets/art`. Đợt 1 không đụng tới ba chỗ đó. Khi commit chỉ thêm đúng file của đợt mình, không `git add .`.

## Chưa giải quyết trong chặng này

Sau khoảng 14 giờ, đệ tử chạm đỉnh và tháp dừng hẳn, chỉ còn phi thăng. Phần ba thêm nội dung nhưng không nâng trần này. Muốn nâng thì cần cảnh giới mới sau Hóa Thần, nên để chặng sau.
