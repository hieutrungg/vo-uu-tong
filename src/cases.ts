// Những chuyện trong phái chờ Tông Sư phán xử. {a} và {b} là hai người trong cuộc.
import type { Trait } from './game.ts'

/** Được mất của một cách xử. stone, ore, herb, pill tính theo bội số mức thưởng hiện tại; expA, expB là phần tu vi của tầng đang luyện. */
export interface Effect {
  stone?: number; ore?: number; herb?: number; pill?: number; expA?: number; expB?: number
  /** Hảo cảm giữa hai người */
  bond?: number
  /** 1 là được bênh, -1 là bị phạt; dồn đủ thì sinh tật mới */
  moodA?: 1 | -1; moodB?: 1 | -1
  marry?: true
  /** Danh tiếng: 1 là ngả về chính đạo, -1 là ma đạo */
  fame?: 1 | -1
}
export interface Choice { label: string; effect: Effect; outcome: string }
/** trait: chỉ xảy ra khi {a} có tính này. */
export interface CaseInfo { id: string; title: string; trait?: Trait; text: string; choices: Choice[] }

export const PROPOSAL = 'ketduyen'
export const CASES: CaseInfo[] = [
  { id: 'anvung', title: 'Lọ đan không cánh mà bay', trait: 'thaman', text: '{a} ăn vụng lọ đan {b} để dành suốt ba tháng. Lúc bị bắt quả tang, {a} vẫn còn nhai.', choices: [
    { label: 'Phạt {a} đền gấp đôi', effect: { pill: 2, bond: -20, moodA: -1 }, outcome: '{a} đền đủ, vừa đền vừa nhìn theo từng viên đan như tiễn người thân.' },
    { label: 'Ăn được là phúc', effect: { expA: 0.25, bond: -36, moodA: 1, fame: -1 }, outcome: '{a} tu vi tăng vọt và ợ một hơi đầy linh khí. {b} đóng cửa phòng rất mạnh.' },
    { label: 'Bắt cả hai đi nấu cơm', effect: { bond: 36, stone: -1, fame: 1 }, outcome: 'Bếp cháy một góc, nhưng hai người đã cười với nhau. Tiền sửa bếp do Tông Sư trả.' },
  ] },
  { id: 'xeplich', title: 'Bảng chấm công', trait: 'cuongviec', text: '{a} tự xếp lịch cho {b} làm từ lúc gà gáy tới lúc trăng lên. Lịch có ghi giờ thở.', choices: [
    { label: 'Duyệt lịch', effect: { stone: 2, bond: -30, moodA: 1, fame: -1 }, outcome: 'Kho đầy lên trông thấy. {b} cũng gầy đi trông thấy.' },
    { label: 'Bắt {a} nghỉ một ngày', effect: { expA: 0.2, bond: 12, moodA: -1, fame: 1 }, outcome: '{a} ngồi thiền trong đau khổ, vô tình ngộ ra chân lý. {b} ngủ bù một giấc dài.' },
    { label: 'Cho {b} làm quản đốc', effect: { stone: 1, expB: 0.15, bond: -12 }, outcome: 'Việc đầu tiên {b} làm là xếp cho {a} một ca nghỉ trưa bốn canh giờ.' },
  ] },
  { id: 'nguthay', title: 'Người ngồi thiền ba ngày', trait: 'luoi', text: '{a} dựng một hình nhân ngồi thiền thay mình rồi trốn đi ngủ. {b} cung kính dâng trà cho hình nhân suốt ba ngày.', choices: [
    { label: 'Phạt {a} luyện bù', effect: { expA: 0.25, bond: -16, moodA: -1, fame: 1 }, outcome: '{a} luyện bù đủ ba ngày, mắt nhắm nghiền. Không ai dám hỏi là thiền hay ngủ.' },
    { label: 'Khen hình nhân làm khéo', effect: { ore: 2, bond: -24, moodA: 1, fame: -1 }, outcome: 'Hình nhân bán được giá cho phái bên cạnh. {b} đòi lại tiền trà mà không ai trả.' },
    { label: 'Cho cả hai ngủ một ngày', effect: { bond: 32, herb: -2 }, outcome: 'Hai người nằm dưới gốc cây, ngủ rất đồng đều. Linh điền hôm đó không ai tưới.' },
  ] },
  { id: 'gapma', title: 'Con ma ở nhà xí', trait: 'nhatgan', text: 'Nửa đêm {a} tưởng {b} là ma, gõ cho một chổi. {b} cũng tưởng {a} là ma, gõ lại một gáo.', choices: [
    { label: 'Bắt {a} gác đêm một tháng', effect: { stone: 1, expA: 0.15, bond: -12, moodA: -1 }, outcome: '{a} gác đêm, vừa đi vừa hát thật to. Trộm nghe thấy cũng sợ.' },
    { label: 'Mua đèn lồng cho cả phái', effect: { stone: -2, bond: 36, fame: 1 }, outcome: 'Nhà xí giờ sáng nhất tông môn. Hai người hẹn nhau đi cùng cho đỡ sợ.' },
    { label: 'Khen {a} ra tay nhanh', effect: { expA: 0.25, bond: -28, moodA: 1, fame: -1 }, outcome: '{a} đặt tên chiêu mới là Tảo Quỷ Trửu Pháp. {b} vẫn còn cục u.' },
  ] },
  { id: 'thachdau', title: 'Chiến thư trước cổng', trait: 'bocdong', text: '{a} dán chiến thư thách đấu {b} trước cổng. Chiến thư sai ba lỗi chính tả, {b} đã khoanh đỏ.', choices: [
    { label: 'Cho đánh, bán vé xem', effect: { stone: 2, bond: -30, fame: -1 }, outcome: 'Vé bán hết trong một khắc. Trận đấu hòa, còn hai người thì chưa hòa.' },
    { label: 'Đánh kín, Tông Sư chỉ điểm', effect: { expA: 0.2, expB: 0.2, bond: -10 }, outcome: 'Cả hai cùng tiến bộ và cùng tin là mình thắng.' },
    { label: 'Phạt {a} chép lại cho đúng', effect: { bond: 20, moodA: -1, fame: 1 }, outcome: '{b} ngồi dạy {a} viết chữ. Bản thứ mười đọc lên lại giống thư mời ăn cơm.' },
  ] },
  { id: 'matkhoa', title: 'Chìa khóa kho', trait: 'cantrong', text: '{a} giấu chìa khóa kho kỹ tới mức chính mình cũng không tìm ra. {b} đang cầm búa đứng đợi.', choices: [
    { label: 'Để {b} phá cửa', effect: { ore: -1, expB: 0.3, bond: -10 }, outcome: '{b} phá cửa bằng một búa, sảng khoái tới mức tu vi tăng. Cửa mới sẽ làm bằng khoáng.' },
    { label: 'Cả hai cùng đi tìm', effect: { bond: 30, moodA: 1, fame: 1 }, outcome: 'Tìm thấy sau hai ngày, trong túi áo {a} đang mặc.' },
    { label: 'Trừ công {a}', effect: { stone: 2, bond: -10, moodA: -1, fame: -1 }, outcome: '{a} nộp phạt đúng hẹn, kèm ba bản sao biên lai.' },
  ] },
  { id: 'ghichu', title: 'Sách mượn có chú thích', trait: 'hieuhoc', text: '{a} mượn bí kíp của {b} rồi ghi chú kín cả lề. Trang cuối có dòng "tác giả viết chưa kỹ". Tác giả là {b}.', choices: [
    { label: 'Cho {a} viết lại cả cuốn', effect: { expA: 0.3, bond: -32, moodA: 1, fame: -1 }, outcome: 'Bản mới dày gấp ba. {b} đọc một trang rồi đem kê chân bàn.' },
    { label: 'Hai người cùng soạn', effect: { expA: 0.1, expB: 0.1, bond: 24, stone: -1, fame: 1 }, outcome: 'Hai người cãi nhau từng dấu phẩy, tốn nhiều giấy, và rất vui.' },
    { label: 'Bắt {a} đền sách mới', effect: { stone: 1, expB: 0.1, bond: -8, moodA: -1 }, outcome: '{a} đền sách sạch tinh. {b} lén chép lại mấy dòng ghi chú.' },
  ] },
  { id: 'aohong', title: 'Áo trắng thành áo hồng', text: '{a} giặt chung đồ cả phái. Áo trắng của {b} giờ màu hồng, và {b} có buổi luận kiếm chiều nay.', choices: [
    { label: 'Hồng thì cứ mặc', effect: { stone: 2, bond: -24, moodB: -1, fame: -1 }, outcome: 'Khách tới xem đông gấp đôi. {b} thắng vì đối thủ cười không cầm nổi kiếm.' },
    { label: 'Mua áo mới cho {b}', effect: { stone: -2, bond: 20, moodB: 1, fame: 1 }, outcome: '{b} hài lòng. {a} mặc luôn chiếc áo hồng và thấy khá hợp.' },
    { label: 'Nhuộm hồng cả phái', effect: { bond: 32, herb: -2 }, outcome: 'Tốn nhiều linh thảo làm phẩm. Phái bên cạnh tưởng Vô Ưu Tông vừa đổi tên.' },
  ] },
  { id: 'meohoang', title: 'Mèo của ai', text: 'Mèo hoang ngủ giường {a}, nhưng ăn cơm của {b}. Cả hai đều nói mèo là của mình.', choices: [
    { label: 'Mèo của {a}', effect: { expA: 0.25, bond: -24, moodA: 1 }, outcome: '{a} ôm mèo thiền định, tâm cảnh rất an ổn. {b} ăn cơm một mình.' },
    { label: 'Mèo của {b}', effect: { expB: 0.25, bond: -24, moodB: 1 }, outcome: '{b} được mèo chọn làm gối. Không dám cử động nên thiền được cả đêm.' },
    { label: 'Mèo là trưởng lão', effect: { bond: 36, herb: -1, fame: 1 }, outcome: 'Mèo nhận chức, hưởng lương bằng cá khô. Hai người cùng làm chân hầu trà.' },
  ] },
  { id: 'tiengngay', title: 'Tiếng ngáy phòng bên', text: '{a} ngáy to tới mức {b} ở phòng bên tưởng có yêu thú, ba lần cầm kiếm xông sang.', choices: [
    { label: 'Cho {a} ra vườn ngủ', effect: { herb: 3, bond: -16, moodA: -1, fame: -1 }, outcome: 'Tiếng ngáy đuổi sạch chim phá ruộng. Linh thảo được mùa.' },
    { label: 'Dạy {b} ngủ giữa tiếng ồn', effect: { expB: 0.25, bond: -10 }, outcome: '{b} luyện thành tâm như nước lặng. Giờ thì gọi dậy cũng không nghe.' },
    { label: 'Xây tường dày hơn', effect: { ore: -2, bond: 28, fame: 1 }, outcome: 'Tường mới dày ba thước. {b} ngủ ngon, sáng ra còn mang bánh sang cho {a}.' },
  ] },
  { id: 'thocham', title: 'Bài thơ dán ở chợ', text: '{a} làm thơ chọc {b}, trẻ con dưới làng đã thuộc lòng. Vần gieo rất hay, đó mới là vấn đề.', choices: [
    { label: 'In thơ đem bán', effect: { stone: 2, bond: -32, moodA: 1, fame: -1 }, outcome: 'Bán chạy tới mức phải in lần hai. {b} mua hết một nửa để đốt.' },
    { label: 'Cho {b} làm thơ đáp lại', effect: { expB: 0.15, bond: 16 }, outcome: 'Hai người đối thơ ba ngày. Dân làng xin thêm hồi thứ tư.' },
    { label: 'Phạt {a} đi gỡ từng tờ', effect: { expA: 0.15, stone: 1, bond: -8, moodA: -1, fame: 1 }, outcome: '{a} gỡ đủ ba trăm tờ, khinh công tiến bộ, tiện đường còn bán được ít củi.' },
  ] },
  { id: 'tuitien', title: 'Túi linh thạch vô chủ', text: '{a} và {b} cùng nhặt được một túi linh thạch. Người thấy trước, người nhặt trước, và túi thì chỉ có một.', choices: [
    { label: 'Sung công', effect: { stone: 3, bond: -16, fame: -1 }, outcome: 'Hai người không còn cãi nhau nữa, vì bận cùng nhìn Tông Sư.' },
    { label: 'Chia đôi', effect: { stone: 1, bond: 20, fame: 1 }, outcome: 'Chia tới viên cuối bị lẻ, hai người góp vào mua bánh ăn chung.' },
    { label: 'Ai thắng cờ thì lấy', effect: { expA: 0.15, expB: 0.15, bond: -8 }, outcome: 'Ván cờ kéo dài hai ngày. Lúc xong, cả hai đều ngộ ra nhiều điều, trừ luật cờ.' },
  ] },
  { id: 'caydao', title: 'Cây đào và thanh kiếm gỗ', text: '{a} chặt cây đào {b} trồng ba năm để đẽo một thanh kiếm gỗ. Kiếm đẽo cũng không được thẳng.', choices: [
    { label: 'Bắt {a} trồng lại cả vườn', effect: { herb: 4, bond: -12, moodA: -1, fame: 1 }, outcome: '{a} trồng ba mươi gốc, cây nào cũng cong giống thanh kiếm.' },
    { label: 'Giữ kiếm làm trấn phái', effect: { ore: 2, bond: -30, moodA: 1, fame: -1 }, outcome: 'Thanh kiếm cong được treo ở Đại Điện. Mỗi lần đi ngang, {b} lại thở dài.' },
    { label: 'Tặng thanh kiếm cho {b}', effect: { expB: 0.1, bond: 24 }, outcome: '{b} luyện thử, phát hiện kiếm cong rất hợp để gãi lưng.' },
  ] },
  { id: 'phatra', title: 'Ấm trà gây ngủ', text: '{b} pha nhầm thảo dược an thần để đãi khách của {a}. Khách ngủ hai ngày chưa dậy, ngáy rất đều.', choices: [
    { label: 'Tính tiền trọ hai ngày', effect: { stone: 2, bond: -20, moodB: 1, fame: -1 }, outcome: 'Khách tỉnh dậy, khen giường êm rồi trả tiền. {a} mất một người bạn, có thêm một khách trọ.' },
    { label: 'Đưa công thức cho đan phòng', effect: { pill: 1, bond: -4 }, outcome: 'Đan phòng có thêm mẻ đan dễ ngủ. Người thử đầu tiên là người canh lò.' },
    { label: 'Hai người cùng xin lỗi', effect: { bond: 28, herb: -1, fame: 1 }, outcome: 'Hai người mang quà linh thảo tới tận nhà khách. Khách không dám uống trà mời lại.' },
  ] },
  { id: 'xemboi', title: 'Quẻ đại hung', text: '{a} gieo quẻ, bảo {b} hôm nay gặp đại nạn. {b} tin thật, trốn dưới gầm giường từ sáng.', choices: [
    { label: 'Cho {b} bế quan luôn', effect: { expB: 0.3, bond: -20 }, outcome: '{b} bế quan dưới gầm giường. Đại nạn duy nhất là đụng đầu lúc chui ra.' },
    { label: 'Mở quầy bói cho {a}', effect: { stone: 2, bond: -12, moodA: 1, fame: -1 }, outcome: 'Quẻ nào {a} cũng phán đại hung, bán bùa giải hạn rất chạy.' },
    { label: 'Bắt {a} đi theo bảo vệ {b}', effect: { bond: 30, moodA: -1, fame: 1 }, outcome: '{a} che ô cho {b} cả ngày. Tới tối thì chính {a} ngã xuống ao.' },
  ] },
  { id: PROPOSAL, title: 'Xin kết đạo lữ', text: '{a} và {b} nắm tay nhau quỳ trước Đại Điện, xin được kết thành đạo lữ. Hai người đã chuẩn bị bài phát biểu dài mười hai trang.', choices: [
    { label: 'Tác hợp', effect: { marry: true, stone: -2, fame: 1 }, outcome: 'Cả phái ăn tiệc ba ngày. {a} và {b} trồng chung một gốc đào, tên cây là Mười Hai Trang.' },
    { label: 'Lo tu luyện trước đã', effect: { expA: 0.4, expB: 0.4, bond: -25, fame: -1 }, outcome: 'Hai người lặng lẽ về luyện công, tiến bộ rất nhanh và không nói chuyện với ai.' },
  ] },
]
