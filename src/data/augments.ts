import type { HeroId, TraitId } from './heroes';
export interface Augment {
  id: number;
  name: string;
  tier: string;
  effect: string;
  requirement: string;
  hero?: HeroId;
  trait: TraitId | null;
}
export const augments: Augment[] = [
  {
    id: 0,
    name: 'Tiết Kiệm Làng Chài',
    tier: 'Bạc',
    effect: 'Nhận 5 vàng ngay, lãi tối đa +1.',
    requirement: 'Không cần tướng tộc nào; hợp khi muốn giữ tiền lấy lãi sớm.',
    trait: null,
  },
  {
    id: 1,
    name: 'Roll Nhẹ Tay',
    tier: 'Bạc',
    effect: 'Nhận 8 lần roll miễn phí.',
    requirement: 'Hợp khi đội đang reroll tướng 1–3 tiền.',
    trait: null,
  },
  {
    id: 2,
    name: 'Học Việc Nhanh',
    tier: 'Bạc',
    effect: 'Nhận 6 kinh nghiệm.',
    requirement: 'Hợp khi muốn lên cấp sớm lấy thêm ô sân/tướng đắt.',
    trait: null,
  },
  {
    id: 3,
    name: 'Khiên Sóng Nhỏ',
    tier: 'Bạc',
    effect:
      'Hàng trước nhận khiên 120 trong 4 giây đầu trận; khiên này không cộng dồn với khiên tộc, lấy khiên lớn hơn.',
    requirement: 'Không cần tướng tộc nào; mạnh nhất khi hàng trước còn yếu.',
    trait: null,
  },
  {
    id: 4,
    name: 'Tướng Khởi Nguồn',
    tier: 'Bạc',
    effect: 'Nhận 2 tướng 2 tiền thuộc tộc đang có nhiều nhất trên sân.',
    requirement: 'Chỉ xuất hiện khi đã có tướng của một tộc trên sân/hàng chờ.',
    trait: null,
  },
  {
    id: 5,
    name: 'Mảnh Trang Bị Dân Gian',
    tier: 'Bạc',
    effect: 'Nhận 1 mảnh trang bị ngẫu nhiên + 2 vàng.',
    requirement: 'Không cần tướng tộc nào.',
    trait: null,
  },
  {
    id: 6,
    name: 'Nghinh Ông',
    tier: 'Vàng',
    effect:
      'Nhận Cá Ông. Khiên sóng tộc Sơn Thủy kích hoạt thêm một lần ở 60% sức mạnh nếu Cá Ông còn sống.',
    requirement: 'Lõi Sơn Thủy: chỉ xuất hiện khi đã có tướng Sơn Thủy trên sân/hàng chờ.',
    trait: 'son_thuy',
  },
  {
    id: 7,
    name: 'Từng Viên Lấp Biển',
    tier: 'Vàng',
    effect: 'Tinh Vệ cứ 2 đòn thường thêm 1 đá phụ tích vào bãi đá; bãi đá đầu tiên giảm 25% sát thương.',
    requirement: 'Lõi Sơn Thủy: chỉ xuất hiện khi đã có tướng Sơn Thủy trên sân/hàng chờ.',
    trait: 'son_thuy',
  },
  {
    id: 8,
    name: 'Pháo Đài Cổ Loa',
    tier: 'Vàng',
    effect: 'Tháp nỏ của Cao Lỗ +40% tốc độ đánh, nhưng máu tháp -25%.',
    requirement: 'Lõi Cổ Loa: chỉ xuất hiện khi đã có tướng Cổ Loa trên sân/hàng chờ.',
    trait: 'co_loa',
  },
  {
    id: 9,
    name: 'Phước Lành Tứ Phủ',
    tier: 'Vàng',
    effect:
      'Ở mốc 2 Tứ Phủ, đồng minh trong vùng phước +12% tốc độ đánh và kháng khống chế 1 giây khi khiên phước kích hoạt.',
    requirement: 'Lõi Tứ Phủ: chỉ xuất hiện khi đã có tướng Tứ Phủ trên sân/hàng chờ.',
    trait: 'tu_phu',
  },
  {
    id: 10,
    name: 'Cổ Tích Kiên Trì',
    tier: 'Vàng',
    effect: 'Tướng Cổ Tích 3 sao đầu tiên cho 9 vàng và hồi 4 máu người chơi, chỉ một lần.',
    requirement: 'Lõi Cổ Tích: chỉ xuất hiện khi đã có tướng Cổ Tích trên sân/hàng chờ.',
    trait: 'co_tich',
  },
  {
    id: 11,
    name: 'Sóng Dữ Thủy Cung',
    tier: 'Vàng',
    effect:
      'Tướng Thủy Cung sau khi lướt qua hàng trước địch +30% tốc độ đánh trong 3 giây, mỗi tướng một lần/trận.',
    requirement: 'Lõi Thủy Cung: chỉ xuất hiện khi đã có tướng Thủy Cung trên sân/hàng chờ.',
    trait: 'thuy_cung',
  },
  {
    id: 12,
    name: 'Sơn Thủy Tranh Hùng',
    tier: 'Kim Cương',
    effect:
      'Sóng của Thủy Tinh bào mòn núi của Sơn Tinh tạo sương mù chậm 30% tốc độ đánh kẻ địch quanh núi trong 3 giây; đá vỡ gây 200 sát thương phép chia đều cho địch quanh núi.',
    requirement:
      'Lõi Sơn Thủy: chỉ xuất hiện khi đã có tướng Sơn Thủy trên sân/hàng chờ; cần cả Sơn Tinh lẫn Thủy Tinh mới phát huy.',
    trait: 'son_thuy',
  },
  {
    id: 13,
    name: 'Yêu Quái Huyết Chiến',
    tier: 'Kim Cương',
    effect:
      'Yêu Quái dưới 50% máu +20% tốc độ đánh, +15% hút máu; người chơi mất thêm 2 máu khi thua vòng.',
    requirement: 'Lõi Yêu Quái: chỉ xuất hiện khi đã có tướng Yêu Quái trên sân/hàng chờ.',
    trait: 'yeu_quai',
  },
  {
    id: 14,
    name: 'Tứ Bất Tử Phá Thế',
    tier: 'Kim Cương',
    effect:
      'Tướng Tứ Bất Tử cast lần đầu phá khiên địch và chậm 30% tốc độ đánh vùng quanh mục tiêu trong 2 giây, mỗi tướng một lần/trận.',
    requirement: 'Lõi Tứ Bất Tử: chỉ xuất hiện khi đã có tướng Tứ Bất Tử trên sân/hàng chờ.',
    trait: 'tu_bat_tu',
  },
  {
    id: 15,
    name: 'Kinh Tế Lớn Làng Biển',
    tier: 'Kim Cương',
    effect: 'Nhận 18 vàng, lãi tối đa +2; không tăng sức mạnh giao tranh.',
    requirement: 'Không cần tướng tộc nào; hợp khi máu còn nhiều và muốn bung tiền late.',
    trait: null,
  },
  {
    id: 16,
    name: 'Lên Đỉnh Núi',
    tier: 'Kim Cương',
    effect: 'Nhận 24 kinh nghiệm + 1 tướng 4 tiền ngẫu nhiên.',
    requirement: 'Không cần tướng tộc nào; hợp khi muốn chạm cấp 8–9 sớm.',
    trait: null,
  },
  {
    id: 17,
    name: 'Mạch Đất',
    tier: 'Bạc',
    effect: 'Đầu trận, tướng ở cột chính giữa nhận 12 năng lượng.',
    requirement: 'Xếp tướng ở cột thứ 4. Tối đa 4 tướng được hưởng.',
    trait: null,
  },
  {
    id: 18,
    name: 'Một Mình Giữ Ải',
    tier: 'Vàng',
    effect: 'Nếu chỉ có một tướng ở hàng đầu tiên, tướng đó nhận 200 máu, 30 giáp và 30 kháng phép đến hết giao tranh.',
    requirement: 'Đặt một tướng đỡ đòn ở hàng sát sân địch. Xếp đồng đội ở ba hàng sau.',
    trait: null,
  },
  {
    id: 19,
    name: 'Hội Thề Diên Hồng',
    tier: 'Kim Cương',
    effect: 'Ở giây thứ 8, mỗi tướng còn sống hồi 25% máu đã mất (tối đa 250) và nhận 15 năng lượng.',
    requirement: 'Kích hoạt một lần mỗi giao tranh. Hợp với đội hình trụ lâu.',
    trait: null,
  },
  {
    id: 20, tier: 'Vàng', hero: 'thach_sanh', trait: null,
    name: 'Rìu Bổ Non',
    effect: 'Đòn thứ ba của Thạch Sanh gây thêm 60/90/140% Công, lan 50% sang 2 địch kề bên. 3★ hồi 150 máu nếu đòn bổ gây sát thương.',
    requirement: 'Thạch Sanh',
  },
  {
    id: 21, tier: 'Vàng', hero: 'tam', trait: null,
    name: 'Vàng Anh Đòi Oán',
    effect: 'Tấm hồi máu còn 50%. Chim vàng đánh địch ít máu nhất, gây 220/410/820 sát thương phép. 3★ giảm thời gian chờ từ 8 còn 5 giây.',
    requirement: 'Tấm',
  },
  {
    id: 22, tier: 'Vàng', hero: 'mai_an_tiem', trait: null,
    name: 'Dưa Nảy Mầm',
    effect: 'Mai An Tiêm tăng sát thương lan lên 75%/15%. Dưa nảy vào địch yếu nhất trong 2 ô, nổ thêm 30/45/65% sát thương gốc, lan nửa lên 2 địch kề.',
    requirement: 'Mai An Tiêm',
  },
  {
    id: 23, tier: 'Vàng', hero: 'my_chau', trait: null,
    name: 'Vũ Tiễn Cổ Loa',
    effect: 'Khi đánh thường, Mỵ Châu bắn thêm lông ngỗng vào tối đa 2 địch đang bị chiêu đánh dấu. Mỗi lông gây 30/45/65% Công dưới dạng sát thương phép.',
    requirement: 'Mỵ Châu',
  },
];
