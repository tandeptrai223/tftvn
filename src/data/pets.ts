export const pets = {
  nghe: { name: 'Nghê Ngọc', portrait: '/assets/pets/nghe.jpg', note: 'Bờm ngọc, chuông đồng' },
  ly: { name: 'Rồng thời Lý', portrait: '/assets/pets/ly.jpg', note: 'Thân vàng, mào lửa' },
  phuong: { name: 'Phượng', portrait: '/assets/pets/phuong.jpg', note: 'Cánh lửa, đuôi ngũ sắc' },
  quy: { name: 'Kim Quy', portrait: '/assets/pets/quy.jpg', note: 'Mai ngọc, vương miện vàng' },
  lac: { name: 'Chim Lạc', portrait: '/assets/pets/lac.jpg', note: 'Cánh ngọc, mỏ vàng' },
  cao: { name: 'Hồ Tinh', portrait: '/assets/pets/cao.jpg', note: 'Chín đuôi tím' },
  ngua: { name: 'Ngựa Sắt', portrait: '/assets/pets/ngua.jpg', note: 'Bờm lửa của Gióng' },
  chep: { name: 'Cá Chép hóa rồng', portrait: '/assets/pets/chep.jpg', note: 'Vảy vàng, sừng non' },
  ho: { name: 'Bạch Hổ', portrait: '/assets/pets/ho.jpg', note: 'Lông tuyết, vằn lam' },
};
export type PetId = keyof typeof pets;
export function savedPet(): PetId {
  const key = localStorage.getItem('than-thu');
  return key && Object.hasOwn(pets, key) ? (key as PetId) : 'nghe';
}
