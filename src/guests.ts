// Khách ghé Tiên Sạn. Món đặt và giá do game.ts tính; ở đây chỉ có người và lời nói.
import type { ElixirId, Side } from './game.ts'

export type Want = 'herb' | 'pill' | 'artifact' | ElixirId
export interface Guest { id: 'thuong' | 'ba' | 'tieuthu' | 'thusinh' | 'chinh' | 'ma'; name: string; /** Chỉ ghé tông môn đã theo phe này, trả giá cao hơn */ side?: Side; asks: Partial<Record<Want, string>>; thanks: string }
export const GUESTS: Guest[] = [
  { id: 'thuong', name: 'Phú thương họ Kim', thanks: 'Phú thương họ Kim gảy bàn tính ba lần, lần nào cũng ra mình lời, nên trả tiền rất vui.', asks: {
    pill: 'Đan của quý phái ta mua cả lọ. Bán lại bao nhiêu thì xin đừng hỏi.',
    artifact: 'Nhà ta dạo này có trộm. Cho ta một món treo ở cửa, sáng một chút, dọa người là chính.',
  } },
  { id: 'ba', name: 'Bà Tư bán trứng', thanks: 'Bà Tư trả đủ tiền, dúi thêm một quả trứng, rồi đòi lại vỏ.', asks: {
    herb: 'Mấy con gà nhà già chê thóc. Bán cho già ít linh thảo, để xem chúng nó đẻ ra cái gì.',
    the: 'Già đi chợ ba mươi dặm mỗi ngày, dạo này hơi mỏi. Có viên nào ăn vào gánh được cả con trâu không?',
  } },
  { id: 'tieuthu', name: 'Tiểu thư nhà họ Bạch', thanks: 'Bạch tiểu thư khen "cũng tạm". Người hầu nói nhỏ rằng đó là lời khen cao nhất năm nay.', asks: {
    artifact: 'Tiệc tuần sau ai cũng đeo ngọc, chán chết. Ta muốn đeo pháp bảo. Đừng hỏi ta có biết dùng không.',
    cuoc: 'Cả tháng rồi không có gì bất ngờ. Nghe nói có loại đan ăn vào chẳng biết sẽ ra sao?',
  } },
  { id: 'thusinh', name: 'Thư sinh đi thi', thanks: 'Thư sinh dốc túi trả tiền, túi trống rồi vẫn cảm ơn thêm một bài thơ. Thơ dài.', asks: {
    kiep: 'Lần thi trước tại hạ vừa đặt bút thì sét đánh trúng mái trường thi. Năm nay phải phòng trước.',
    doc: 'Quán trọ dưới núi nấu canh nấm rất ngon. Tại hạ muốn ăn thêm bát nữa, nhưng lần này có chuẩn bị.',
  } },
  { id: 'chinh', name: 'Trưởng lão chính đạo', side: 'chinh', thanks: 'Trưởng lão trả tiền, đọc thêm một bài giảng về chữ tín dài hai canh giờ. Phần này miễn phí.', asks: {
    pill: 'Bần đạo đi khuyên người hướng thiện. Tay không thì không ai nghe, có đan phát kèm thì đông lắm.',
    the: 'Đứng giữ phong thái cả ngày rất mỏi lưng. Chuyện này xin đừng kể với ai.',
  } },
  { id: 'ma', name: 'Sứ giả ma giáo', side: 'ma', thanks: 'Sứ giả cười ghê rợn, đếm tiền đủ từng viên, xin hóa đơn rồi biến vào khói đen.', asks: {
    doc: 'Ta tẩm độc vào tay áo, rồi quên mất và lau miệng. Có hàng ngay không?',
    cuoc: 'Giáo chủ dặn mua thứ gì vô thường, khó đoán, nhuốm mùi định mệnh. Giáo chủ chán cờ cá ngựa rồi.',
  } },
]
