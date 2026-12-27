// Avatar linh thú import thẳng vào bundle (anh báo avatar lỗi 27/12):
// đường dẫn chuỗi 'assets/...' trong danh sách linh thú không tải được
// trên Space, còn file import được Vite đóng gói cùng JS/CSS nên luôn hiện.
import ngheImg from '../assets/pets/nghe.jpg';
import lyImg from '../assets/pets/ly.jpg';
import phuongImg from '../assets/pets/phuong.jpg';
import quyImg from '../assets/pets/quy.jpg';
import lacImg from '../assets/pets/lac.jpg';
import caoImg from '../assets/pets/cao.jpg';
import nguaImg from '../assets/pets/ngua.jpg';
import chepImg from '../assets/pets/chep.jpg';
import hoImg from '../assets/pets/ho.jpg';
import ongImg from '../assets/pets/ong.jpg';
import cocImg from '../assets/pets/coc.jpg';
import hacImg from '../assets/pets/hac.jpg';
import keImg from '../assets/pets/ke.jpg';
import trauImg from '../assets/pets/trau.jpg';
import lanImg from '../assets/pets/lan.jpg';
import banhImg from '../assets/pets/banh.jpg';
import duaImg from '../assets/pets/dua.jpg';

export const pets = {
  nghe: { name: 'Nghê Con', portrait: ngheImg, note: 'Bờm ngọc, chuông đồng' },
  ly: { name: 'Rồng thời Lý', portrait: lyImg, note: 'Thân vàng, mào lửa' },
  phuong: { name: 'Phượng', portrait: phuongImg, note: 'Cánh lửa, đuôi ngũ sắc' },
  quy: { name: 'Kim Quy', portrait: quyImg, note: 'Mai ngọc, vương miện vàng' },
  lac: { name: 'Chim Lạc Con', portrait: lacImg, note: 'Cánh ngọc, mỏ vàng' },
  cao: { name: 'Hồ Tinh', portrait: caoImg, note: 'Chín đuôi tím' },
  ngua: { name: 'Ngựa Sắt', portrait: nguaImg, note: 'Bờm lửa của Gióng' },
  chep: { name: 'Cá Chép hóa rồng', portrait: chepImg, note: 'Vảy vàng, sừng non' },
  ho: { name: 'Bạch Hổ', portrait: hoImg, note: 'Lông tuyết, vằn lam' },
  ong: {name:'Cá Ông Con', portrait:ongImg,note:'Cá voi đầu to, thân nhỏ dần về đuôi, bụng kem, bong bóng trên đầu.'},
  coc: {name:'Cóc Vàng', portrait:cocImg,note:'Cóc vàng thân bẹt, mắt lồi, đồng tiền treo sát ngực, ngồi trên chồng xu.'},
  hac: {name:'Hạc Tiên', portrait:hacImg,note:'Hạc trắng cổ cong liền mạch, mào đỏ, mỏ dài, đầu lông cánh đen, chân dài.'},
  ke: {name:'Bạch Kê Con', portrait:keImg,note:'Gà trắng mào đỏ ba thùy, tích đỏ, mỏ ngắn cam, đuôi cong dựng, chân vàng.'},
  trau: {name:'Trâu Vàng Con', portrait:trauImg,note:'Trâu vàng u vai, sừng lưỡi liềm xoè ngang, vòng mũi và chuông đồng.'},
  lan: {name:'Kỳ Lân Con', portrait:lanImg,note:'Kỳ lân dáng hươu, một sừng vàng, bờm lửa ngọc, vảy hai sườn.'},
  banh: {name:'Bánh Chưng Mascot', portrait:banhImg,note:'Bánh chưng vuông lá dong, mặt cute trên thân, 2 tay 2 chân tí hon.'},
  dua: {name:'Sọ Dừa Lăn', portrait:duaImg,note:'Quả dừa tròn nâu có biểu cảm, chỏm lá xanh, 2 tay 2 chân.'},
};
export type PetId = keyof typeof pets;
/** Shop price in Xu Hội Làng for pets that are bought instead of earned. */
export const petPrices: Partial<Record<PetId, number>> = { banh: 500 };
export function savedPet(): PetId {
  const key = localStorage.getItem('than-thu');
  return key && Object.hasOwn(pets, key) ? (key as PetId) : 'nghe';
}
