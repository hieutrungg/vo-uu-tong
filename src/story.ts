import type { Drawn, Mood, Place } from './art.ts'

/** a, b là hai đệ tử của người chơi; {a} và {b} trong lời thoại được thay bằng tên họ. */
export type Who = 'ts' | 'bep' | 'a' | 'b' | 'cao' | 'ma' | 'maKim' | 'da' | 'daLua' | 'vuong' | 'sua' | 'maton'
export interface Line { who: Who; mood?: Mood; text?: string }
export interface Frame { place: Place; cast: Line[]; close?: boolean; note?: string }
export interface Chapter { title: string; frames: Frame[] }

export const EXTRAS: Record<Exclude<Who, 'a' | 'b'>, Drawn> = {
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
]
