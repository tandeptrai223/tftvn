export const pets = {
  nghe: { name: 'Nghê Con', portrait: '/assets/pets/nghe.jpg', note: 'Bờm ngọc, chuông đồng' },
  ly: { name: 'Rồng thời Lý', portrait: '/assets/pets/ly.jpg', note: 'Thân vàng, mào lửa' },
  phuong: { name: 'Phượng', portrait: '/assets/pets/phuong.jpg', note: 'Cánh lửa, đuôi ngũ sắc' },
  quy: { name: 'Kim Quy', portrait: '/assets/pets/quy.jpg', note: 'Mai ngọc, vương miện vàng' },
  lac: { name: 'Chim Lạc Con', portrait: '/assets/pets/lac.jpg', note: 'Cánh ngọc, mỏ vàng' },
  cao: { name: 'Hồ Tinh', portrait: '/assets/pets/cao.jpg', note: 'Chín đuôi tím' },
  ngua: { name: 'Ngựa Sắt', portrait: '/assets/pets/ngua.jpg', note: 'Bờm lửa của Gióng' },
  chep: { name: 'Cá Chép hóa rồng', portrait: '/assets/pets/chep.jpg', note: 'Vảy vàng, sừng non' },
  ho: { name: 'Bạch Hổ', portrait: '/assets/pets/ho.jpg', note: 'Lông tuyết, vằn lam' },
  ong: {name:'Cá Ông Con', portrait:'/assets/toon/ca_ong.jpg',note:'Xanh ngọc, phun nước hình tim và cầu vồng khi đồng minh được cứu; biểu cảm cứu nạn.'},
  coc: {name:'Cóc Vàng', portrait:'/assets/toon/coc_kien_troi.jpg',note:'Cóc vàng ngậm tiền, kêu mưa tiền xu khi nhận thưởng Battle Pass.'},
  hac: {name:'Hạc Tiên', portrait:'/assets/toon/chim_lac.jpg',note:'Hạc trắng mào đỏ, bay vòng quanh sàn khi thắng trận.'},
  ke: {name:'Bạch Kê Con', portrait:'/assets/toon/bach_ke_tinh.jpg',note:'Gà trắng mini gáy sáng khi vào trận, lông đuôi cầu vồng ở dạng 3.'},
  trau: {name:'Trâu Vàng Con', portrait:'/assets/toon/trau_vang_ho_tay.jpg',note:'Trâu vàng mini lội sóng quanh sàn, chuông đồng kêu khi chợ phiên mở.'},
  lan: {name:'Kỳ Lân Con', portrait:'/assets/toon/ky_lan.jpg',note:'Kỳ lân con vảy ngọc, hào quang giáng phúc khi roll ra tướng 5 tiền.'},
  rua: {name:'Rùa Kim Quy Con', portrait:'/assets/toon/kim_quy.jpg',note:'Rùa vàng mini mang gươm nhỏ trên mai, lặn nổi quanh sàn.'},
  banh: {name:'Bánh Chưng Mascot', portrait:'/assets/toon/banh_chung_banh_giay.jpg',note:'Bánh chưng vuông nhảy lò cò, lá dong tung bay khi thắng.'},
  dua: {name:'Sọ Dừa Lăn', portrait:'/assets/toon/so_dua.jpg',note:'Sọ dừa lăn vòng quanh sàn, thổi sáo khi chờ ghép trận.'},
  vang: {name:'Chim Lạc Vàng', portrait:'/assets/toon/chim_lac.jpg',note:'Chim Lạc dát vàng trống đồng, hiệu ứng kết liễu mưa lông vàng.'},
};
export type PetId = keyof typeof pets;
export function savedPet(): PetId {
  const key = localStorage.getItem('than-thu');
  return key && Object.hasOwn(pets, key) ? (key as PetId) : 'nghe';
}
