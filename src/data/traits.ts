import type { TraitId } from './heroes';

export interface TraitDef {
  id: TraitId;
  name: string;
  color: string;
  breakpoints: number[];
  summary: string;
  tiers: { count: number; text: string }[];
}

export const TRAIT_DEFS: Record<TraitId, TraitDef> = {
  "son_thuy": {
    "id": "son_thuy",
    "name": "Sơn Thủy",
    "color": "#fc6846",
    "breakpoints": [
      2,
      4,
      6
    ],
    "summary": "cứu nguy và câu giờ cho carry tích lũy.",
    "tiers": [
      {
        "count": 2,
        "text": "Khi một tướng Sơn Thủy xuống dưới 40% máu, nhận khiên sóng 350 trong 4 giây. Mỗi tướng kích hoạt tối đa 1 lần/vòng, khiên mới thay khiên cũ chứ không cộng dồn."
      },
      {
        "count": 4,
        "text": "Khiên sóng tăng lên 775; đồng minh được cứu +25% tốc độ đánh khi khiên còn. Vẫn giới hạn 1 lần/tướng/vòng."
      },
      {
        "count": 6,
        "text": "Khiên sóng 1050. Khi khiên vỡ, sóng xung kích làm choáng kẻ địch xung quanh 1,5 giây. Cuối trận mặc định chọn một hướng: Sơn Tinh giữ thế hoặc Thủy Tinh phá thế, không lấy cả hai sức mạnh tối đa cùng lúc."
      }
    ]
  },
  "co_loa": {
    "id": "co_loa",
    "name": "Cổ Loa",
    "color": "#fdc3cc",
    "breakpoints": [
      2,
      4
    ],
    "summary": "hỏa lực đứng yên và phá khiên.",
    "tiers": [
      {
        "count": 2,
        "text": "Tướng Cổ Loa đứng yên 2,5 giây nhận +28% sát thương và +28 giáp/kháng phép, mất khi di chuyển."
      },
      {
        "count": 4,
        "text": "+55% sát thương, +55 giáp/kháng phép. Nỏ thần của đội bắn phụ một mũi tên xuyên hàng 340 sát thương mỗi 5 giây."
      }
    ]
  },
  "co_tich": {
    "id": "co_tich",
    "name": "Cổ Tích",
    "color": "#3698bf",
    "breakpoints": [
      4,
      7
    ],
    "summary": "reroll rẻ, càng đánh lâu càng tăng sát thương/tốc đánh.",
    "tiers": [
      {
        "count": 4,
        "text": "Tướng Cổ Tích mỗi 4 giây giao tranh nhận +4% sát thương và tốc độ đánh, cộng dồn tối đa 5 lần."
      },
      {
        "count": 7,
        "text": "Mỗi 3 giây nhận +6%, cộng dồn tối đa 6 lần. Tướng Cổ Tích đầu tiên sắp ngã biến hình né đòn 1,5 giây (1 lần/vòng)."
      }
    ]
  },
  "tu_phu": {
    "id": "tu_phu",
    "name": "Tứ Phủ",
    "color": "#e89bc1",
    "breakpoints": [
      2,
      4
    ],
    "summary": "hào quang tốc đánh và hồi máu thấp cho cả đội, late rất bền.",
    "tiers": [
      {
        "count": 2,
        "text": "Phước lành nhỏ: toàn đội +9% tốc độ đánh và hồi 1,5% máu tối đa mỗi giây khi dưới 50% máu."
      },
      {
        "count": 4,
        "text": "Hào quang lớn: toàn đội +17% tốc độ đánh, hồi 1,9% máu tối đa mỗi giây khi dưới 50% máu; tướng Tứ Phủ +15 giáp/kháng phép. Ghép cả Tứ Phủ lẫn Tứ Bất Tử rất đắt."
      }
    ]
  },
  "tu_bat_tu": {
    "id": "tu_bat_tu",
    "name": "Tứ Bất Tử",
    "color": "#ffbc48",
    "breakpoints": [
      2,
      4
    ],
    "summary": "từng cá nhân phá thế, sát thương/phép và hồi máu thấp rất cao ở mốc 4.",
    "tiers": [
      {
        "count": 2,
        "text": "Tướng Tứ Bất Tử +20% sức mạnh phép thuật và sát thương. Chưa có hồi máu ở mốc này."
      },
      {
        "count": 4,
        "text": "+48% sát thương/phép thuật, hồi 2% máu tối đa mỗi giây khi dưới 50% máu. Kỹ năng của Tứ Bất Tử để lại vùng linh khí hồi máu cho đồng minh trong 4 giây."
      }
    ]
  },
  "yeu_quai": {
    "id": "yeu_quai",
    "name": "Yêu Quái",
    "color": "#b08bea",
    "breakpoints": [
      2,
      4
    ],
    "summary": "càng xuống máu càng hút máu và đánh nhanh, lật kèo giữa trận.",
    "tiers": [
      {
        "count": 2,
        "text": "Tướng Yêu Quái dưới 70% máu +30% hút máu và +60% tốc độ đánh; nhận thêm 15% sát thương từ tướng Tứ Phủ và Tứ Bất Tử."
      },
      {
        "count": 4,
        "text": "+55% hút máu, +105% tốc độ đánh khi dưới 70% máu; vẫn chịu khắc chế 15% của Tứ Phủ/Tứ Bất Tử."
      }
    ]
  },
  "thuy_cung": {
    "id": "thuy_cung",
    "name": "Thủy Cung",
    "color": "#55d7ed",
    "breakpoints": [
      2,
      4
    ],
    "summary": "lướt qua hàng trước, bùng nổ vài giây đầu và làm chậm/làm ướt hàng sau.",
    "tiers": [
      {
        "count": 2,
        "text": "Tướng Thủy Cung đầu trận lướt qua hàng trước địch, +40% tốc độ đánh trong 4 giây sau khi lướt; đòn đầu tiên làm chậm 50% trong 2,5 giây."
      },
      {
        "count": 4,
        "text": "Sau khi lướt đầu trận, tướng Thủy Cung +30% sát thương trong 4 giây (cộng với tốc đánh mốc 2). Mỗi khi tung kỹ năng, sóng nước quét quanh mục tiêu gây 210 sát thương phép, làm chậm 70% trong 2,5 giây và làm ướt 4 giây."
      }
    ]
  },
  "hoi_lang": {
    "id": "hoi_lang",
    "name": "Hội Làng",
    "color": "#eb8652",
    "breakpoints": [
      4,
      6,
      8
    ],
    "summary": "đông người, máu dày, càng thấp máu càng hăng và reroll rẻ.",
    "tiers": [
      {
        "count": 4,
        "text": "Tướng Hội Làng +180 máu; dưới 50% máu tăng 16% tốc độ đánh."
      },
      {
        "count": 6,
        "text": "+360 máu; dưới 50% máu tăng 30% tốc độ đánh."
      },
      {
        "count": 8,
        "text": "+600 máu; dưới 50% máu tăng 46% tốc độ đánh."
      }
    ]
  },
  "phuc_loc": {
    "id": "phuc_loc",
    "name": "Phúc Lộc",
    "color": "#f0c54d",
    "breakpoints": [
      2,
      4
    ],
    "summary": "kinh tế vượt trội để lên cấp/roll chốt tướng đắt, thua vẫn có bù kinh nghiệm.",
    "tiers": [
      {
        "count": 2,
        "text": "Thắng vòng có 80% cơ hội rơi 1 vàng hoặc mảnh vật phẩm; thua bù 8 kinh nghiệm. Lộc vàng tối đa 4/vòng tính cả kỹ năng."
      },
      {
        "count": 4,
        "text": "Thắng vòng chắc chắn rơi lộc; thua bù 16 kinh nghiệm. Lộc vàng tối đa 7/vòng tính cả kỹ năng, không chồng vô hạn với lõi kinh tế."
      }
    ]
  },
  "nguyet_duyen": {
    "id": "nguyet_duyen",
    "name": "Nguyệt Duyên",
    "color": "#ef82b1",
    "breakpoints": [
      2,
      3
    ],
    "summary": "chia khiên/hồi máu và tăng tốc đánh, cứu carry bị dồn một mục tiêu.",
    "tiers": [
      {
        "count": 2,
        "text": "Hai đồng minh Nguyệt Duyên gần nhau chia 18% khiên/hồi máu nhận được (trần 220 khiên/170 máu mỗi lần), +12% tốc độ đánh."
      },
      {
        "count": 3,
        "text": "Chia 26% khiên/hồi máu (cùng trần), +22% tốc độ đánh."
      }
    ]
  },
  "tran_trach": {
    "id": "tran_trach",
    "name": "Trấn Trạch",
    "color": "#7ed9b2",
    "breakpoints": [
      2,
      4
    ],
    "summary": "hàng đầu giảm sát thương và phản phép, giữ cửa cho carry tầm xa.",
    "tiers": [
      {
        "count": 2,
        "text": "Tướng Trấn Trạch ở hàng đầu giảm 12% sát thương nhận, phản 65 sát thương phép khi bị đánh (hồi chiêu 1 giây)."
      },
      {
        "count": 4,
        "text": "Giảm 22% sát thương nhận, phản 115 sát thương phép khi bị đánh (hồi chiêu 1 giây)."
      }
    ]
  },
  "am_phu": {
    "id": "am_phu",
    "name": "Âm Phủ",
    "color": "#c29cff",
    "breakpoints": [
      2,
      3
    ],
    "summary": "hạ gục là hồi máu/năng lượng lăn cầu tuyết, Diêm Vương kết liễu xuyên khiên.",
    "tiers": [
      {
        "count": 2,
        "text": "Khi một kẻ địch bị hạ, tướng Âm Phủ thấp máu nhất hồi 11% máu và 22 năng lượng (hồi chiêu 3,5 giây)."
      },
      {
        "count": 3,
        "text": "Hồi 20% máu và 38 năng lượng (hồi chiêu 3,5 giây)."
      }
    ]
  },
  "tu_phap": {
    "id": "tu_phap",
    "name": "Tứ Pháp",
    "color": "#78b4ff",
    "breakpoints": [
      2,
      3
    ],
    "summary": "combo ướt–sấm bùng nổ diện rộng khi mưa trúng cụm địch.",
    "tiers": [
      {
        "count": 2,
        "text": "Kẻ địch bị ướt nhận thêm 29% sát thương phép/điện. Ướt không cộng dồn, chỉ làm mới thời gian."
      },
      {
        "count": 3,
        "text": "Kẻ bị ướt nhận thêm 52% sát thương phép/điện; sấm của Pháp Lôi lan thêm 1 mục tiêu."
      }
    ]
  },
  "ho_ve": {
    "id": "ho_ve",
    "name": "Hộ Vệ",
    "color": "#76c4eb",
    "breakpoints": [
      2,
      4
    ],
    "summary": "Tường thành hàng trước, hứng đòn cho cả đội.",
    "tiers": [
      {
        "count": 2,
        "text": "Hộ Vệ +25 giáp và kháng phép."
      },
      {
        "count": 4,
        "text": "+60 giáp/kháng phép, đầu trận nhận khiên 325 (không cộng dồn với khiên Sơn Thủy, lấy khiên lớn hơn)."
      }
    ]
  },
  "dau_si": {
    "id": "dau_si",
    "name": "Đấu Sĩ",
    "color": "#e66a4d",
    "breakpoints": [
      2,
      4
    ],
    "summary": "Lăn xả tuyến đầu, vừa trâu vừa hút máu.",
    "tiers": [
      {
        "count": 2,
        "text": "Đấu Sĩ +160 máu, +8% hút máu."
      },
      {
        "count": 4,
        "text": "+360 máu, +16% hút máu."
      }
    ]
  },
  "thich_khach": {
    "id": "thich_khach",
    "name": "Thích Khách",
    "color": "#d384b0",
    "breakpoints": [
      2
    ],
    "summary": "Lướt ra sau lưng, ám sát carry địch.",
    "tiers": [
      {
        "count": 2,
        "text": "Thích Khách đầu trận lướt ra hàng sau địch, +35% sát thương chí mạng."
      }
    ]
  },
  "cung_thu": {
    "id": "cung_thu",
    "name": "Cung Thủ",
    "color": "#79cd7d",
    "breakpoints": [
      2
    ],
    "summary": "Bắn càng lâu càng nhanh, giữ vị trí tốt là mưa tên cuối trận.",
    "tiers": [
      {
        "count": 2,
        "text": "Cung Thủ +20% tốc độ đánh, mỗi giây giao tranh +4% nữa (tối đa cộng thêm +32%)."
      }
    ]
  },
  "thuat_si": {
    "id": "thuat_si",
    "name": "Thuật Sĩ",
    "color": "#aa9bee",
    "breakpoints": [
      2,
      4
    ],
    "summary": "Phép thuật diện rộng, hồi mana nhanh để tung chiêu liên tục.",
    "tiers": [
      {
        "count": 2,
        "text": "Thuật Sĩ +30 sức mạnh phép thuật, hồi 2 mana/giây."
      },
      {
        "count": 4,
        "text": "+70 sức mạnh phép thuật, kỹ năng giảm 30% kháng phép của kẻ địch trúng chiêu."
      }
    ]
  },
  "ky_si": {
    "id": "ky_si",
    "name": "Kỵ Sĩ",
    "color": "#3cb7ef",
    "breakpoints": [
      2
    ],
    "summary": "Cặp đột kích lao thẳng vào tuyến sau địch.",
    "tiers": [
      {
        "count": 2,
        "text": "Kỵ Sĩ đầu trận lao vào tuyến sau địch, đòn đầu tiên làm choáng 1,5 giây và gây thêm 75% sát thương."
      }
    ]
  },
  "tro_chien": {
    "id": "tro_chien",
    "name": "Trợ Chiến",
    "color": "#d89643",
    "breakpoints": [
      2,
      4
    ],
    "summary": "Hồi máu, dựng khiên, giữ đội sống dai để lật kèo.",
    "tiers": [
      {
        "count": 2,
        "text": "Hồi máu và khiên của Trợ Chiến mạnh hơn 25% (khiên vẫn không cộng dồn vô hạn)."
      },
      {
        "count": 4,
        "text": "Mạnh hơn 55%. Kỹ năng còn hồi 30 mana cho đồng minh thấp máu nhất."
      }
    ]
  },
  "doc_cuoc": {
    "id": "doc_cuoc",
    "name": "Nhất Thể Song Thân",
    "color": "#2fbfae",
    "breakpoints": [
      1
    ],
    "summary": "Hệ độc nhất của Độc Cước: biến đổi nguyên vẹn giữa dạng Sơn (Trụ Bờ) và dạng Thủy (Lướt Bè) tùy đội hình hiện tại của bạn.",
    "tiers": [
      {
        "count": 1,
        "text": "Dạng biến đổi theo đội hình hiện tại trên bàn (tính các đồng minh khác) và khóa khi vào giao tranh. Thiên chống chịu (Hộ Vệ, Đấu Sĩ, Trấn Trạch) hoặc cân bằng: dạng Sơn (HP 1150, giáp 45, mana 0/90) — Trụ Bờ dựng khiên 500/750/1200, giảm 25% sát thương nhận, khiêu khích địch trong 2 ô, đồng minh sau lưng giảm 15% sát thương tầm xa, hết trụ sóng đất 180/270/450. Thiên tuyến sau/hỗ trợ (Trợ Chiến, Thuật Sĩ, Cung Thủ, Thủy Cung): dạng Thủy (HP 950, giáp 35, kháng phép 40, mana 30/80) — Lướt Bè dựng khiên 380/560/900 cho đồng minh thấp máu nhất và 50% cho bản thân, đẩy lùi + làm chậm 30%, gây 220/330/550 sát thương, hồi 120/180/300 mỗi lần lướt. Khiên không cộng dồn vô hạn; tổng giảm sát thương tối đa 45%."
      }
    ]
  }
};
export const TRAIT_ORDER = Object.keys(TRAIT_DEFS) as TraitId[];
