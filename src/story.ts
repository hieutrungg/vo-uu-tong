import type { Drawn, Mood, Place } from './art.ts'

/** a, b là hai đệ tử của người chơi; {a} và {b} trong lời thoại được thay bằng tên họ. */
export type Who = 'ts' | 'bep' | 'a' | 'b' | 'cao' | 'ma' | 'maKim' | 'da' | 'daLua' | 'vuong' | 'sua' | 'maton' | 'maKim2' | 'ma2' | 'da2' | 'sua2' | 'than' | 'ung2' | 'cua2' | 'ran2' | 'long' | 'do2' | 'hoa2' | 'quan2' | 'diem' | 'guest-chinh' | 'guest-ma' | 'guest-ba' | 'spirit-long'
export interface Line { who: Who; mood?: Mood; text?: string }
export interface Frame { place: Place; cast: Line[]; close?: boolean; note?: string }
export interface Chapter { title: string; frames: Frame[] }

export const EXTRAS: Record<Exclude<Who, 'a' | 'b' | 'guest-chinh' | 'guest-ma' | 'guest-ba' | 'spirit-long'>, Drawn> = {
  ts: { look: { female: false, hair: 0, hairColor: 4, accessory: 1 }, role: 'phap', element: 'kim', mood: 'calm' },
  bep: { look: { female: false, hair: 1, hairColor: 1, accessory: 2 }, role: 'y', element: 'tho', mood: 'calm', ladle: true },
  cao: { kind: 'beast', element: 'moc', boss: false },
  ma: { kind: 'ghost', element: 'moc', boss: false },
  maKim: { kind: 'ghost', element: 'kim', boss: false },
  da: { kind: 'golem', element: 'thuy', boss: false },
  daLua: { kind: 'golem', element: 'hoa', boss: false },
  vuong: { kind: 'golem', element: 'tho', boss: true },
  sua: { kind: 'beast', element: 'thuy', boss: false },
  maton: { kind: 'beast', element: 'hoa', boss: true },
  // Phần hai: tay chân của Thần Tướng
  maKim2: { kind: 'ghost', element: 'kim', boss: false, elite: true },
  ma2: { kind: 'ghost', element: 'moc', boss: false, elite: true },
  da2: { kind: 'golem', element: 'thuy', boss: false, elite: true },
  sua2: { kind: 'beast', element: 'thuy', boss: false, elite: true },
  than: { kind: 'golem', element: 'tho', boss: true, elite: true },
  // Phần ba: người của Long Cung; rồng con dùng tranh linh sủng spirit-long
  ung2: { kind: 'bird', element: 'thuy', boss: false, elite: true },
  cua2: { kind: 'crab', element: 'thuy', boss: false, elite: true },
  ran2: { kind: 'snake', element: 'kim', boss: false, elite: true },
  long: { kind: 'snake', element: 'thuy', boss: true, elite: true },
  // Phần bốn: người của Địa Phủ; Mạnh Bà chính là Bà Tư bán trứng, tranh guest-ba
  do2: { kind: 'ghost', element: 'thuy', boss: false, elite: true },
  hoa2: { kind: 'ghost', element: 'hoa', boss: false, elite: true },
  quan2: { kind: 'ghost', element: 'tho', boss: false, elite: true },
  diem: { kind: 'ghost', element: 'kim', boss: true, elite: true },
}

const say = (who: Who, text?: string, mood: Mood = 'calm'): Line => ({ who, text, mood })
const frame = (place: Place, ...cast: Line[]): Frame => ({ place, cast })
const close = (place: Place, line: Line): Frame => ({ place, cast: [line], close: true })

export const CHAPTERS: Chapter[] = [
  { title: 'Mở đầu: Kho báu là cái chổi', frames: [
    { ...frame('san', say('ts', 'Từ hôm nay, ta là Tông Sư ở đây.')), note: 'Vô Ưu Tông: ba trăm năm lịch sử, ba tháng nợ tiền gạo.' },
    frame('dien', say('ts', 'Kho báu của tông môn đâu?', 'sad'), say('bep', 'Dạ đây. Một cái chổi, còn khá mới.')),
    frame('san', say('a', 'Con là {a}, xin được bái sư!', 'happy'), say('b', 'Con là {b}. Con đi cùng cho vui.')),
    { ...close('dem', say('bep', 'GÀ! ĐÀN GÀ BIẾN MẤT RỒI!', 'shock')), note: 'Ngay đêm đó...' },
  ] },
  { title: '1. Con gà không chịu khai', frames: [
    frame('san', say('bep', 'Mười hai con, giờ còn đúng một con.', 'sad'), say('ts', 'Con còn lại nói gì?')),
    frame('san', say('bep', 'Nó không chịu khai.'), say('a', 'Có dấu chân cáo ở đây!', 'shock')),
    frame('nui', say('cao', 'Gà nào? Ta ăn chay mà.'), say('b', 'Mép ngươi còn dính lông kìa.')),
    close('nui', say('cao', 'ANH EM, LÊN!')),
  ] },
  { title: '2. Măng biết nói', frames: [
    frame('rung', say('a', 'Lũ cáo khai có kẻ thuê chúng.'), say('b', 'Trả công bằng gì?')),
    frame('rung', say('a', 'Bằng gà.'), say('b', 'Gà của mình á?!', 'shock')),
    frame('rung', say('ma', 'Kẻ nào giẫm lên măng của ta...'), say('b', 'M-m-măng biết nói!', 'shock')),
    close('rung', say('ma', 'LÀ MA! MA NÓI!')),
  ] },
  { title: '3. Dòng suối khó tính', frames: [
    frame('suoi', say('a', 'Suối này biết nói thật sao?'), say('b', 'Thì cứ hỏi thử.')),
    frame('suoi', say('da', 'Áo ngươi hai tháng chưa giặt.'), say('a', '...', 'shock')),
    frame('suoi', say('da', 'Còn ngươi ngáy to lắm.'), say('b', 'Ai kể với ngươi hả?!', 'angry')),
    close('suoi', say('a', 'VÌ DANH DỰ!', 'angry')),
  ] },
  { title: '4. Mùi gà nướng', frames: [
    frame('lo', say('ts', 'Lò tắt trăm năm mà vẫn còn khói.'), say('bep', 'Khói này... có mùi gà nướng.', 'sad')),
    frame('lo', say('a', 'Lông gà khắp nơi!', 'shock'), say('b', 'Chúng ta đến muộn rồi.', 'sad')),
    frame('lo', say('daLua', 'Đơn của Ma Tôn, nướng chưa xong!'), say('a', 'Ma Tôn nào cơ?')),
    close('lo', say('daLua', 'CHẾT, LỠ MIỆNG!')),
  ] },
  { title: '5. Giấc ngủ ngàn năm', frames: [
    frame('hang', say('vuong', 'Kẻ nào đào mỏ lúc ta đang ngủ?'), say('ts', 'Ờ... tất cả chúng ta.')),
    frame('hang', say('vuong', 'Ta mới ngủ được chín trăm năm!'), say('a', 'Vậy cũng đủ giấc rồi mà.')),
    frame('hang', say('vuong', 'Ma Tôn? Kẻ nợ ta ba con gà ấy à?'), say('ts', 'Hắn nợ cả ngươi sao?', 'shock')),
    close('hang', say('vuong', 'ĐÁNH TRƯỚC, KỂ SAU!')),
  ] },
  { title: '6. Kiếm cũng biết buồn', frames: [
    frame('kiem', say('b', 'Sao nhiều kiếm gãy thế này?'), say('a', 'Chủ của chúng đều thua Ma Tôn.')),
    frame('kiem', say('maKim', 'Chủ ta vứt ta lại để chạy cho nhẹ.'), say('a', 'Nghe mà đau lòng.', 'sad')),
    frame('kiem', say('maKim', 'Rồi ngươi cũng bỏ vũ khí thôi!'), say('b', 'Không đời nào! Nó đắt lắm!', 'angry')),
    close('kiem', say('maKim', 'CHỨNG MINH ĐI!')),
  ] },
  { title: '7. Đường tắt', frames: [
    frame('dam', say('a', 'Cứ đi thẳng là tới.'), say('b', 'Ta qua gốc cây này ba lần rồi.')),
    frame('dam', say('a', 'Cây nào chẳng giống nhau.'), say('b', 'Ta khắc tên lên nó mà!', 'angry')),
    frame('dam', say('sua', 'Lạc à? Để ta chỉ đường cho.'), say('a', 'May quá, cảm ơn nhé!', 'happy')),
    close('dam', say('sua', 'ĐƯỜNG VÀO BỤNG TA!')),
  ] },
  { title: '8. Hiện vật', frames: [
    frame('lua', say('bep', 'Nóng thế này, nướng gà khỏi cần củi.', 'happy'), say('ts', 'Bác theo tới tận đây làm gì?', 'shock')),
    frame('lua', say('bep', 'Đi đòi gà!', 'angry'), say('ts', 'Bằng cái muôi đó?')),
    frame('lua', say('daLua', 'Cấm mang đồ ăn lên núi!'), say('bep', 'Tay ngươi đang cầm đùi gà kìa.')),
    close('lua', say('daLua', 'CÁI NÀY LÀ... HIỆN VẬT!')),
  ] },
  { title: '9. Có hẹn trước không?', frames: [
    frame('cong', say('ma', 'Người sống vui lòng quay lại.'), say('a', 'Bọn ta chỉ đi ngang qua thôi.')),
    frame('cong', say('ma', 'Có hẹn trước không?'), say('b', 'Có. Hẹn đánh Ma Tôn.')),
    frame('cong', say('ma', 'Trong sổ không có tên các ngươi.'), say('a', 'Thì viết thêm vào.', 'happy')),
    close('cong', say('ma', 'QUY ĐỊNH LÀ QUY ĐỊNH!')),
  ] },
  { title: '10. Lời hứa ba trăm năm', frames: [
    frame('dem', say('maton', 'Cuối cùng ngươi cũng tới, Tông Sư.'), say('ts', 'Trả gà đây!', 'angry')),
    frame('dem', say('maton', 'Vượt chín ải chỉ vì mười một con gà?'), say('bep', 'Con nào cũng có tên cả đấy!', 'angry')),
    frame('dem', say('maton', 'Xưa kia, tông môn này hứa nuôi cơm ta.'), say('ts', 'Hứa? Ai hứa?', 'shock')),
    close('dem', say('maton', 'TỔ SƯ NHÀ NGƯƠI! RỒI QUÊN LUÔN!')),
  ] },
  { title: 'Đoạn kết: Thêm một cái bát', frames: [
    frame('dem', say('maton', 'Ta chỉ đói thôi mà...'), say('ts', 'Sao ngươi không gõ cửa?', 'sad')),
    frame('dien', say('bep', 'Thêm một cái bát thôi, có gì đâu.', 'happy'), say('maton', '...Có đùi gà không?')),
    frame('san', say('maton', 'Từ nay ta xin trông chuồng gà.'), say('b', 'Khoan. Ai trông cơ?', 'shock')),
    { ...frame('san', say('a', undefined, 'happy'), say('ts', 'Thôi, thêm người là thêm vui.', 'happy'), say('bep', undefined, 'shock')), note: 'Sáng hôm sau, chuồng gà lại vắng đi một con. Hết (?)' },
  ] },
  { title: 'Kết chính đạo: Bảng vàng', frames: [
    { ...frame('chinh', say('guest-chinh', 'Chính đạo tới bái phỏng quý phái!'), say('ts', 'Mời vào. Nhớ lau chân nhé.')), note: 'Một năm sau, hoa nở kín cổng Vô Ưu Tông.' },
    frame('chinh', say('guest-chinh', 'Quý phái đứng đầu bảng vàng năm nay!'), say('bep', 'Có thưởng gà không?', 'happy')),
    frame('chinh', say('maton', 'Ta cũng tính là chính đạo hả?'), say('b', 'Trông gà cũng là tích đức.', 'happy')),
    { ...frame('chinh', say('a', undefined, 'happy'), say('ts', 'Treo bảng cao lên, che chỗ mái dột.', 'happy'), say('bep', undefined, 'happy')), note: 'Mái không dột nữa. Bảng vàng thì hơi ẩm. Hết.' },
  ] },
  { title: 'Kết ma đạo: Hung danh', frames: [
    { ...frame('ma', say('guest-ma', 'Thuộc hạ bái kiến Ma Chủ!'), say('ts', 'Ma Chủ nào? Ở đâu?', 'shock')), note: 'Một năm sau, trời trên Vô Ưu Tông đỏ như ớt.' },
    frame('ma', say('guest-ma', 'Cách ngài xử án làm cả ma giới run sợ.'), say('a', 'Bọn con thì quen rồi.')),
    frame('ma', say('maton', 'Ta làm Ma Tôn ba trăm năm, chưa ác tới vậy.'), say('bep', 'Than ít thôi. Rửa bát đi.', 'angry')),
    { ...frame('ma', say('b', undefined, 'shock'), say('ts', 'Có ai dám tới đòi nợ gạo nữa không?', 'happy'), say('bep', undefined, 'happy')), note: 'Không ai dám. Người bán gạo còn gửi biếu thêm hai bao. Hết.' },
  ] },
  { title: 'Phi thăng: Nhớ khóa cửa', frames: [
    frame('phithang', say('a', 'Tông Sư, cổng trời mở rồi.'), say('ts', 'Mang áo ấm. Trên đó gió lắm.', 'sad')),
    frame('phithang', say('a', 'Con sẽ phù hộ tông môn.', 'happy'), say('bep', 'Phù hộ chuồng gà trước nhé.', 'sad')),
    close('phithang', say('a', 'CON ĐI ĐÂY!', 'happy')),
    { ...frame('dien', say('ts', 'Kho báu còn lại gì?'), say('bep', 'Dạ, một cái chổi. Vẫn khá mới.')), note: 'Tông môn đóng cửa trăm năm, rồi lại mở.' },
  ] },
  { title: '11. Con gà thứ mười hai', frames: [
    { ...frame('san', say('bep', 'Con gà cuối cùng! Mất rồi!', 'sad'), say('maton', 'Đừng nhìn ta. Đêm qua ta ngủ.')), note: 'Vụ án tưởng đã khép lại từ lâu.' },
    frame('san', say('a', 'Lông gà cháy xém này.', 'shock'), say('ts', 'Sét đánh trúng gà à?')),
    frame('set', say('b', 'Lông rơi thành một đường thẳng.'), say('maKim2', 'Đường này cấm người đi bộ.')),
    close('set', say('maKim2', 'ĐI BỘ THÌ ĂN SÉT!')),
  ] },
  { title: '12. Không bán chịu', frames: [
    frame('choquy', say('ts', 'Chợ này có bán gà không?'), say('ma2', 'Có. Ba loại: mất, lạc, và lấy trộm.')),
    frame('choquy', say('bep', 'Con nào tên Tiểu Hoa?', 'sad'), say('ma2', 'Con đó khách lớn đặt rồi.')),
    frame('choquy', say('b', 'Khách nào?', 'angry'), say('ma2', 'To lắm. Đội vương miện. Trả bằng đá.')),
    close('choquy', say('ma2', 'HỎI NHIỀU THÌ TÍNH PHÍ!')),
  ] },
  { title: '13. Tầng bị tẩy', frames: [
    frame('day', say('a', 'Sơ đồ ghi tháp chỉ có tầng một.'), say('b', 'Vậy mình đang đứng ở tầng mấy?', 'shock')),
    frame('day', say('da2', 'Tầng âm một. Phòng gửi đồ của Thần Tướng.'), say('ts', 'Có ai gửi gà không?')),
    frame('day', say('da2', 'Có. Đã nhận, đã ký, đã cho ăn.'), say('bep', 'Cho ăn gì đấy?', 'angry')),
    close('day', say('da2', 'BÍ MẬT CỦA KHÁCH HÀNG!')),
  ] },
  { title: '14. Đi nhẹ thôi', frames: [
    frame('may', say('b', 'Mình đang đi trên mây thật à?', 'shock'), say('a', 'Đừng nhìn xuống.')),
    frame('may', say('bep', 'Ta nghe tiếng cục tác!', 'happy'), say('ts', 'Bác nghe được từ đây á?', 'shock')),
    frame('may', say('sua2', 'Đường này chỉ dành cho khách dự tiệc.'), say('a', 'Bọn ta đi cùng món chính.')),
    close('may', say('sua2', 'THIỆP MỜI ĐÂU?')),
  ] },
  { title: '15. Ba con gà', frames: [
    frame('tiec', say('than', 'Lại là các ngươi. Ta vừa được phong thần.'), say('ts', 'Trả gà cho bọn ta trước đã.', 'angry')),
    frame('tiec', say('than', 'Ma Tôn nợ ta ba con. Ta mới lấy một.'), say('maton', 'Chuyện chín trăm năm trước mà!')),
    frame('tiec', say('bep', 'Nợ của hắn, sao bắt gà của ta?', 'angry'), say('than', 'Hắn ăn cơm nhà ngươi thì nhà ngươi trả.')),
    close('tiec', say('than', 'CÒN THIẾU HAI CON NỮA!')),
  ] },
  { title: 'Đoạn kết phần hai: Thêm hai cái bát', frames: [
    frame('tiec', say('than', 'Thật ra... ta chưa ăn nó.'), say('bep', 'Tiểu Hoa! Béo lên hẳn!', 'happy')),
    frame('tiec', say('than', 'Tiệc phong thần mà không ai đến.'), say('ts', 'Nên bắt gà để có người đi tìm?', 'shock')),
    frame('dien', say('bep', 'Thêm hai cái bát. Một to, một rất to.', 'happy'), say('maton', 'Coi như trả nợ nhé.')),
    { ...frame('san', say('a', undefined, 'happy'), say('ts', 'Ai trông chuồng gà tối nay?', 'happy'), say('b', undefined, 'shock')), note: 'Sáng hôm sau, chuồng gà thừa ra ba quả trứng. Hết thật.' },
  ] },
  { title: '16. Quả trứng thứ ba', frames: [
    frame('san', say('bep', 'Hai quả nở ra gà. Quả này... có sừng.', 'shock'), say('spirit-long', 'Chíp!')),
    frame('san', say('ts', 'Tiểu Hoa ấp nhầm trứng rồng rồi.', 'shock'), say('a', 'Trên vỏ có ghi: gửi Đông Hải.')),
    frame('ben', say('ts', 'Cho năm vé ra biển.'), say('ung2', 'Sáu. Con rồng cũng phải mua vé.')),
    close('ben', say('ung2', 'RỒNG CON TÍNH GIÁ NGƯỜI LỚN!')),
  ] },
  { title: '17. Đi ngang', frames: [
    frame('sanho', say('cua2', 'Đứng lại! Tuần tra biển đây.'), say('b', 'Nó chạy ngang kìa, đuổi theo!')),
    frame('sanho', say('a', 'Đuổi mãi mà nó vẫn ở bên cạnh.', 'sad'), say('ts', 'Tại con cứ chạy thẳng.')),
    frame('sanho', say('spirit-long', 'Chíp?'), say('cua2', 'Thái tử? Sao người lại kêu như gà?')),
    close('sanho', say('cua2', 'BẮT CÓC THÁI TỬ! BẮT HẾT!')),
  ] },
  { title: '18. Kho báu ba ngàn năm', frames: [
    frame('taudam', say('b', 'Tàu đắm! Chắc đầy kho báu!', 'happy'), say('ran2', 'Ta canh kho này cả đời rồi.')),
    frame('taudam', say('b', 'Sao rương nào cũng toàn giấy?', 'shock'), say('ran2', 'Hóa đơn của Long Cung đấy.')),
    frame('taudam', say('ts', 'Tờ này ghi: một quả trứng, gửi chuồng gà.', 'shock'), say('bep', 'Ai ký nhận? Dấu chân gà mà!', 'shock')),
    close('taudam', say('ran2', 'CHƯA TRẢ TIỀN THÌ ĐỪNG ĐỌC!')),
  ] },
  { title: '19. Lấy số xếp hàng', frames: [
    frame('vumon', say('a', 'Sao cửa này đông thế?'), say('cua2', 'Cá chép chờ hóa rồng. Lấy số đi.')),
    frame('vumon', say('ts', 'Đang gọi số mấy rồi?'), say('cua2', 'Số 9981. Của ngươi là hai vạn lẻ ba.')),
    frame('vumon', say('b', 'Nó là rồng sẵn rồi, vào trước được không?'), say('spirit-long', 'Chíp!')),
    close('vumon', say('cua2', 'CHEN HÀNG LÀ SÉT ĐÁNH!')),
  ] },
  { title: '20. Con gọi ai là mẹ', frames: [
    frame('longcung', say('long', 'Lũ bắt cóc! Trả con cho ta!'), say('ts', 'Bọn ta mang nó tới trả mà.', 'shock')),
    frame('longcung', say('long', 'Con ơi, cha đây!'), say('spirit-long', 'Chíp chíp chíp!')),
    frame('longcung', say('bep', 'Nó hỏi mẹ Tiểu Hoa đâu rồi.', 'sad'), say('long', 'Mẹ nó là... một con gà?')),
    close('longcung', say('long', 'TA KHÔNG THÔNG GIA VỚI GÀ!')),
  ] },
  { title: 'Đoạn kết phần ba: Kê thêm cái chum', frames: [
    frame('longcung', say('long', 'Ta bận trị thủy, gửi trứng nhầm chỗ.'), say('ts', 'Ba ngàn năm mới đi tìm?', 'shock')),
    frame('dien', say('bep', 'Ăn đã. Đói thì khó làm cha.', 'happy'), say('long', 'Cho ta... một chum cơm.')),
    frame('dien', say('maton', 'Ngồi dịch vào.'), say('than', 'Hết chỗ dịch rồi.')),
    { ...frame('san', say('ts', 'Nhớ mẹ thì cứ về thăm.', 'happy'), say('spirit-long', 'Chíp!')), note: 'Từ đó, cứ rằm là trời mưa đúng một chỗ: ngay trên chuồng gà. Hết, lần này chắc vậy.' },
  ] },
  { title: '21. Vé một chiều', frames: [
    { ...frame('san', say('ma2', 'Ngon quá. Bọn ta chưa muốn đầu thai.'), say('bep', 'Nồi cơm vơi một nửa rồi!', 'shock')), note: 'Mùi cơm bay xuống tận Hoàng Tuyền. Diêm Vương gửi trát, đòi giải nồi cơm về tòa.' },
    frame('vongxuyen', say('ts', 'Cho năm vé khứ hồi.'), say('do2', 'Ở đây chỉ bán vé một chiều.')),
    frame('vongxuyen', say('ung2', 'Bến ta tính vé theo đầu người.'), say('do2', 'Bến ta tính theo kiếp.')),
    close('vongxuyen', say('do2', 'XƯA NAY CÓ AI ĐÒI VỀ ĐÂU!')),
  ] },
  { title: '22. Ma đi dã ngoại', frames: [
    frame('bingan', say('a', 'Sao ma trải chiếu kín đồi thế này?', 'shock'), say('hoa2', 'Chờ cơm. Ta giữ chỗ từ hôm qua.')),
    frame('bingan', say('ts', 'Các vị không đi đầu thai à?'), say('hoa2', 'Đầu thai rồi ai giữ chỗ cho ta?')),
    frame('bingan', say('b', 'Nồi này là bị cáo, không ăn được.'), say('hoa2', 'Ăn hết thì còn ai để xử nữa.')),
    close('bingan', say('hoa2', 'ĐỂ NỒI LẠI, NGƯỜI CỨ ĐI!')),
  ] },
  { title: '23. Bát canh ế', frames: [
    frame('naiha', say('ts', 'Bà Tư bán trứng! Sao bà ở đây?', 'shock'), say('guest-ba', 'Ngày bán trứng, đêm bán canh.')),
    frame('naiha', say('guest-ba', 'Từ hôm có mùi cơm, canh ta ế sạch.'), say('bep', 'Để ta nếm xem thiếu gì nào.')),
    frame('naiha', say('a', 'Bác ơi, thiếu gì hả bác?'), say('bep', 'Thiếu... ta là ai ấy nhỉ?', 'shock')),
    close('naiha', say('guest-ba', 'MUỐN QUA CẦU THÌ MUA MỘT BÁT!')),
  ] },
  { title: '24. Sai một dòng', frames: [
    frame('sinhtu', say('b', 'Sổ sinh tử đây à? Dày thật.'), say('quan2', 'Suỵt. Sổ đang ngủ.')),
    frame('sinhtu', say('a', 'Tông Sư: thích ăn thóc, đẻ trứng đều.', 'shock'), say('ts', 'Đó là Tiểu Hoa mà!', 'angry')),
    frame('sinhtu', say('ts', 'Vậy tuổi thọ của ta ghi ở đâu?', 'shock'), say('quan2', 'Trang gia cầm, dòng cuối.')),
    close('sinhtu', say('quan2', 'SỔ KHÔNG BAO GIỜ SAI!')),
  ] },
  { title: '25. Bị cáo là nồi cơm', frames: [
    frame('diemla', say('bep', 'Thưa quan, nó chỉ là cái nồi.', 'sad'), say('diem', 'Bị cáo có quyền im lặng.')),
    frame('diemla', say('ts', 'Ngài giấu gì sau tay áo thế?'), say('diem', 'Tang vật. Ta đang... xem xét.')),
    frame('diemla', say('a', 'Tang vật còn dính trên râu kìa.', 'shock'), say('diem', 'Xem xét phải kỹ chứ!')),
    close('diemla', say('diem', 'TUYÊN ÁN: TỊCH THU CẢ NỒI!')),
  ] },
  { title: 'Đoạn kết phần bốn: Không ai nhớ công thức', frames: [
    frame('diemla', say('bep', 'Ngồi xuống. Ăn nóng mới ngon.', 'happy'), say('diem', 'Ba ngàn năm rồi ta chưa nghỉ trưa.')),
    frame('naiha', say('guest-ba', 'Dạy ta nấu cơm, ta dạy ông nấu canh.'), say('bep', 'Được! Vừa nấu vừa nếm nhé.', 'happy')),
    frame('naiha', say('guest-ba', 'Bước một là gì ấy nhỉ?'), say('bep', 'Bà là ai ấy nhỉ?', 'shock')),
    { ...frame('san', say('a', undefined, 'shock'), say('ts', 'Tối nay ai nấu cơm?', 'sad'), say('b', undefined, 'sad')), note: 'Từ đó Địa Phủ có giờ nghỉ trưa, còn ma thì ăn xong mới đi đầu thai. Hết, trừ khi có ai nhớ ra đoạn sau.' },
  ] },
]
