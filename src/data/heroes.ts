export type CostTier = 1 | 2 | 3 | 4 | 5;

export type TraitId =
  | 'son_thuy'
  | 'co_loa'
  | 'co_tich'
  | 'tu_phu'
  | 'tu_bat_tu'
  | 'yeu_quai'
  | 'thuy_cung'
  | 'hoi_lang'
  | 'phuc_loc'
  | 'nguyet_duyen'
  | 'tran_trach'
  | 'am_phu'
  | 'tu_phap'
  | 'ho_ve'
  | 'dau_si'
  | 'thich_khach'
  | 'cung_thu'
  | 'thuat_si'
  | 'ky_si'
  | 'tro_chien'
  | 'doc_cuoc';
export type HeroId =
  | 'kim_quy'
  | 'thach_sanh'
  | 'tam'
  | 'tao_quan'
  | 'tho_dia'
  | 'da_trang'
  | 'ngu_tinh'
  | 'au_co'
  | 'lac_long_quan'
  | 'mai_an_tiem'
  | 'my_chau'
  | 'trong_thuy'
  | 'chu_dong_tu'
  | 'tien_dung'
  | 'tinh_ve'
  | 'an_duong_vuong'
  | 'cao_lo'
  | 'ha_ba'
  | 'thuong_luong'
  | 'ho_tinh'
  | 'mau_thoai'
  | 'ca_ong'
  | 'thanh_giong'
  | 'mau_thuong_ngan'
  | 'long_vuong'
  | 'chan_tinh'
  | 'son_tinh'
  | 'thuy_tinh'
  | 'mau_thuong_thien'
  | 'lieu_hanh'
  | 'ong_ba_bi'
  | 'so_dua'
  | 'chu_teu'
  | 'banh_chung_banh_giay'
  | 'chang_ngoc_may_man'
  | 'thang_bom'
  | 'co_tien_oc'
  | 'cay_tre_tram_dot'
  | 'coc_kien_troi'
  | 'nghe_da'
  | 'ngua_chin_hong_mao'
  | 'ong_but'
  | 'than_tai'
  | 'chu_cuoi'
  | 'ong_to_ba_nguyet'
  | 'ca_chep_hoa_rong'
  | 'chim_than_an_khe'
  | 'ma_da'
  | 'ga_chin_cua'
  | 'chuc_nu'
  | 'phap_van'
  | 'phap_loi'
  | 'ho_phap'
  | 'trau_vang_ho_tay'
  | 'hon_truong_ba'
  | 'bach_ke_tinh'
  | 'chim_lac'
  | 'diem_vuong'
  | 'ky_lan'
  | 'than_tru_troi'
  | 'doc_cuoc'
  | 'dai_bang';
export interface HeroDef {
  id: HeroId;
  name: string;
  cost: CostTier;
  traits: TraitId[];
  roleLabel: string;
  origin: string;
  portrait: string;
  accentColor: string;
  stats: {
    hp: number;
    ad: number;
    ap: number;
    armor: number;
    mr: number;
    as: number;
    range: number;
    maxMana: number;
    startMana: number;
  };
  skill: {
    name: string;
    shortDesc: string;
    color: string;
    values: [number, number, number];
    tag: string;
  };
  lore: string;
  rig?: HeroId;
  guide?: string;
}

export const EXPANSION: HeroDef[] = [
  {
    "id": "ong_ba_bi",
    "name": "Ông Ba Bị",
    "cost": 1,
    "traits": [
      "yeu_quai",
      "hoi_lang",
      "thich_khach"
    ],
    "roleLabel": "Sát thủ dọa trẻ",
    "origin": "Cổ tích",
    "portrait": "assets/toon/ong_ba_bi.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 490.0,
      "ad": 59.0,
      "ap": 100.0,
      "armor": 25.0,
      "mr": 25.0,
      "as": 0.87,
      "range": 1.0,
      "maxMana": 75.0,
      "startMana": 25
    },
    "skill": {
      "name": "Chui Vào Bao Bị",
      "shortDesc": "Kéo kẻ địch yếu máu nhất gần đó vào bao, gây sợ hãi 1/1.5/2 giây và sát thương phép; sợ hãi giảm dần khi chồng với nguồn sợ hãi khác.",
      "color": "#c95d24",
      "tag": "Sát thủ dọa trẻ",
      "values": [
        155,
        240,
        403
      ]
    },
    "lore": "Ông Ba Bị xách bao đi dọa trẻ con không chịu ngủ trưa.",
    "rig": "ha_ba",
    "guide": "Điểm mạnh\nKhống chế rẻ, bắt lẻ carry yếu máu; mảnh Hội Làng/Yêu Quái 1 tiền.\nĐiểm yếu\nMáu giấy, sợ hãi bị giảm dần khi đội đã có Bạch Kê Tinh.\nTình huống nên chọn\nKhi cần khống chế rẻ và mảnh Hội Làng sớm.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDao Găm Hà Bá\nGăng Tay Chí Mạng\nÁo Choàng Tàng Hình\nCách khắc chế\nXếp carry vào góc, kẹp hai tướng cạnh bên chặn đường lướt của Ông Ba Bị; khiên đầu trận và khống chế diện rộng khóa sát thủ trước khi kịp dồn sát thương.\nHướng chơi phù hợp\nHội Làng reroll · Yêu Quái đổi máu"
  },
  {
    "id": "so_dua",
    "name": "Sọ Dừa",
    "cost": 1,
    "traits": [
      "co_tich",
      "hoi_lang",
      "dau_si"
    ],
    "roleLabel": "Đấu sĩ lăn nảy",
    "origin": "Cổ tích",
    "portrait": "assets/toon/so_dua.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 680.0,
      "ad": 51.0,
      "ap": 100.0,
      "armor": 32.0,
      "mr": 32.0,
      "as": 0.67,
      "range": 1.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Lăn Nảy Biến Hình",
      "shortDesc": "Lăn nảy qua tối đa 3 kẻ địch gây sát thương vật lý, mỗi lần nảy giảm dần; khi xuống thấp máu biến hình thành chàng trai khỏe mạnh, tăng máu và tốc đánh một lần/vòng.",
      "color": "#c98838",
      "tag": "Đấu sĩ lăn nảy",
      "values": [
        148,
        229,
        385
      ]
    },
    "lore": "Sọ Dừa lăn đi chăn bò, đêm về hóa chàng trai thổi sáo.",
    "rig": "thach_sanh",
    "guide": "Điểm mạnh\nCơ động, dọn hàng sau tốt ở giá 1 tiền; hợp reroll Hội Làng/Cổ Tích.\nĐiểm yếu\nĐường lăn dễ đoán, sợ khống chế cứng giữa chừng.\nTình huống nên chọn\nKhi reroll 1 tiền và cần đấu sĩ cơ động.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nRìu Đá Sơn Tinh\nGiáp Đồng Cổ Loa\nNgọc Hút Máu\nCách khắc chế\nKéo dài giao tranh bằng khiên và hồi máu, làm chậm để Sọ Dừa không chạm được carry; giảm hồi máu để cắt hút máu Đấu Sĩ.\nHướng chơi phù hợp\nHội Làng reroll · Cổ Tích reroll phụ"
  },
  {
    "id": "chu_teu",
    "name": "Chú Tễu",
    "cost": 1,
    "traits": [
      "co_tich",
      "hoi_lang",
      "ho_ve"
    ],
    "roleLabel": "Tank rối nước",
    "origin": "Cổ tích",
    "portrait": "assets/toon/chu_teu.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 850.0,
      "ad": 47.0,
      "ap": 100.0,
      "armor": 45.0,
      "mr": 45.0,
      "as": 0.57,
      "range": 1.0,
      "maxMana": 90.0,
      "startMana": 30
    },
    "skill": {
      "name": "Té Nước Khiêu Khích",
      "shortDesc": "Khiêu khích kẻ địch xung quanh 1.5/2/2.5 giây, né đòn trong lúc khiêu khích và té nước làm chậm 25%.",
      "color": "#2bb8d6",
      "tag": "Tank rối nước",
      "values": [
        90,
        140,
        234
      ]
    },
    "lore": "Chú Tễu múa rối nước, bụng phệ cười tươi mở màn hội làng.",
    "rig": "tho_dia",
    "guide": "Điểm mạnh\nTank 1 tiền có khiêu khích + né đòn, giữ carry rất tốt đầu trận.\nĐiểm yếu\nSát thương thấp, hết khiêu khích là mỏng.\nTình huống nên chọn\nKhi carry hay bị lao vào và cần tank rẻ giữ chân địch.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nKhiên Mai Rùa\nGiáp Đồng Cổ Loa\nDây Chuyền Cá Ông\nCách khắc chế\nĐừng dồn sát thương vào Chú Tễu: dùng phá khiên của Trọng Thủy, sát thương theo phần máu, và vòng qua hàng trước bằng Thích Khách/Kỵ Sĩ để chạm carry phía sau.\nHướng chơi phù hợp\nHội Làng reroll · Cổ Loa pháo đài"
  },
  {
    "id": "banh_chung_banh_giay",
    "name": "Bánh Chưng Bánh Giầy",
    "cost": 1,
    "traits": [
      "co_tich",
      "phuc_loc",
      "tro_chien"
    ],
    "roleLabel": "Mascot hỗ trợ",
    "origin": "Cổ tích",
    "portrait": "assets/toon/banh_chung_banh_giay.jpg",
    "accentColor": "#f0c54d",
    "stats": {
      "hp": 530.0,
      "ad": 37.0,
      "ap": 100.0,
      "armor": 28.0,
      "mr": 32.0,
      "as": 0.72,
      "range": 3.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Vuông Tròn Sum Vầy",
      "shortDesc": "Bánh Chưng dựng khối chắn giảm sát thương cho đồng minh phía sau; Bánh Giầy lăn quanh đội tăng 10/15/25% tốc độ đánh trong 3 giây.",
      "color": "#58c958",
      "tag": "Mascot hỗ trợ",
      "values": [
        125,
        194,
        325
      ]
    },
    "lore": "Bánh vuông tượng đất, bánh tròn tượng trời, lễ vật Lang Liêu dâng vua Hùng.",
    "rig": "tho_dia",
    "guide": "Điểm mạnh\nMascot vuông/tròn vừa chắn vừa buff tốc đánh; mảnh Phúc Lộc rẻ nhất.\nĐiểm yếu\nChắn chỉ một hướng, bản thân yếu.\nTình huống nên chọn\nKhi cần mảnh Phúc Lộc và buff tốc đánh rẻ.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDây Chuyền Cá Ông\nChuông Chùa Hồi Mana\nKhiên Mai Rùa\nCách khắc chế\nDồn sát thương bùng nổ hạ một mục tiêu trước khi Bánh Chưng Bánh Giầy kịp cứu; giảm hồi máu và ám sát Bánh Chưng Bánh Giầy sớm để đội địch mất nguồn câu giờ.\nHướng chơi phù hợp\nPhúc Lộc kinh tế · Hội Làng reroll"
  },
  {
    "id": "chang_ngoc_may_man",
    "name": "Chàng Ngốc May Mắn",
    "cost": 1,
    "traits": [
      "co_tich",
      "phuc_loc",
      "thich_khach"
    ],
    "roleLabel": "Sát thủ vận may",
    "origin": "Cổ tích",
    "portrait": "assets/toon/chang_ngoc_may_man.jpg",
    "accentColor": "#f0c54d",
    "stats": {
      "hp": 540.0,
      "ad": 61.0,
      "ap": 100.0,
      "armor": 25.0,
      "mr": 25.0,
      "as": 0.87,
      "range": 1.0,
      "maxMana": 75.0,
      "startMana": 25
    },
    "skill": {
      "name": "Vấp Ngã Tránh Chiêu",
      "shortDesc": "Vấp ngã né kỹ năng định hướng đầu tiên nhắm vào mình, đồng thời có cơ hội rơi 1 vàng hoặc mảnh nhỏ (có trần mỗi vòng).",
      "color": "#ffc436",
      "tag": "Sát thủ vận may",
      "values": [
        95,
        147,
        247
      ]
    },
    "lore": "Chàng ngốc đi đâu cũng gặp may, ngã cũng ngã vào chỗ có lộc.",
    "rig": "da_trang",
    "guide": "Điểm mạnh\nNé chiêu + kinh tế nhỏ; hợp đội Phúc Lộc chồng lộc có trần.\nĐiểm yếu\nSát thương không ổn định, né chỉ một lần.\nTình huống nên chọn\nKhi đội Phúc Lộc cần thêm nguồn lộc và sát thủ rẻ.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDao Găm Hà Bá\nGăng Tay Chí Mạng\nÁo Choàng Tàng Hình\nCách khắc chế\nXếp carry vào góc, kẹp hai tướng cạnh bên chặn đường lướt của Chàng Ngốc May Mắn; khiên đầu trận và khống chế diện rộng khóa sát thủ trước khi kịp dồn sát thương.\nHướng chơi phù hợp\nPhúc Lộc kinh tế"
  },
  {
    "id": "thang_bom",
    "name": "Thằng Bờm",
    "cost": 1,
    "traits": [
      "co_tich",
      "hoi_lang",
      "tro_chien"
    ],
    "roleLabel": "Hỗ trợ quạt mo",
    "origin": "Cổ tích",
    "portrait": "assets/toon/thang_bom.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 555.0,
      "ad": 38.0,
      "ap": 100.0,
      "armor": 28.0,
      "mr": 32.0,
      "as": 0.72,
      "range": 3.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Quạt Mo Đổi Buff",
      "shortDesc": "Phẩy quạt mo biến một hiệu ứng có lợi của kẻ địch mạnh nhất thành bất lợi tương ứng và trộm một phần tốc độ đánh của hắn trong 3 giây.",
      "color": "#58b847",
      "tag": "Hỗ trợ quạt mo",
      "values": [
        120,
        186,
        312
      ]
    },
    "lore": "Thằng Bờm có cái quạt mo, phú ông đổi ba bò chín trâu cũng không lấy.",
    "rig": "tho_dia",
    "guide": "Điểm mạnh\nKhắc chế đội buff nhiều; cơ chế đổi buff thành debuff không ai khác có.\nĐiểm yếu\nGặp đội không buff là mất nửa giá trị.\nTình huống nên chọn\nKhi địch dựa vào buff tốc đánh/khiên để thắng.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDây Chuyền Cá Ông\nChuông Chùa Hồi Mana\nKhiên Mai Rùa\nCách khắc chế\nDồn sát thương bùng nổ hạ một mục tiêu trước khi Thằng Bờm kịp cứu; giảm hồi máu và ám sát Thằng Bờm sớm để đội địch mất nguồn câu giờ.\nHướng chơi phù hợp\nHội Làng reroll · Phúc Lộc kinh tế"
  },
  {
    "id": "co_tien_oc",
    "name": "Cô Tiên Ốc",
    "cost": 2,
    "traits": [
      "co_tich",
      "hoi_lang",
      "tro_chien"
    ],
    "roleLabel": "Hỗ trợ vỏ ốc",
    "origin": "Cổ tích",
    "portrait": "assets/toon/co_tien_oc.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 680.0,
      "ad": 47.0,
      "ap": 100.0,
      "armor": 30.0,
      "mr": 34.0,
      "as": 0.74,
      "range": 3.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Chui Vỏ Hồi Máu",
      "shortDesc": "Chui vào vỏ ốc vàng nâu, không bị chọn mục tiêu trong 2 giây, đồng thời hồi máu cho đồng minh thấp máu nhất; hồi máu có trần khi chồng Nguyệt Duyên.",
      "color": "#f2b94e",
      "tag": "Hỗ trợ vỏ ốc",
      "values": [
        240,
        372,
        624
      ]
    },
    "lore": "Cô Tiên Ốc bước ra từ vỏ ốc, quét nhà nấu cơm giúp chàng trai nghèo.",
    "rig": "tam",
    "guide": "Điểm mạnh\nTự bảo vệ + hồi máu cứu người; mảnh Hội Làng 2 tiền.\nĐiểm yếu\nTrong vỏ không đánh được, hồi chiêu dài.\nTình huống nên chọn\nKhi carry cần cứu và đội thiếu hồi máu.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDây Chuyền Cá Ông\nChuông Chùa Hồi Mana\nKhiên Mai Rùa\nCách khắc chế\nDồn sát thương bùng nổ hạ một mục tiêu trước khi Cô Tiên Ốc kịp cứu; giảm hồi máu và ám sát Cô Tiên Ốc sớm để đội địch mất nguồn câu giờ.\nHướng chơi phù hợp\nHội Làng reroll · Sơn Thủy cứu nguy"
  },
  {
    "id": "cay_tre_tram_dot",
    "name": "Cây Tre Trăm Đốt",
    "cost": 2,
    "traits": [
      "co_tich",
      "tran_trach",
      "ho_ve"
    ],
    "roleLabel": "Tank trói đường thẳng",
    "origin": "Cổ tích",
    "portrait": "assets/toon/cay_tre_tram_dot.jpg",
    "accentColor": "#7ed9b2",
    "stats": {
      "hp": 925.0,
      "ad": 54.0,
      "ap": 100.0,
      "armor": 47.0,
      "mr": 47.0,
      "as": 0.59,
      "range": 1.0,
      "maxMana": 90.0,
      "startMana": 30
    },
    "skill": {
      "name": "Khắc Nhập Khắc Xuất",
      "shortDesc": "Trói mọi kẻ địch trên một đường thẳng 1.5/2/2.5 giây và gây sát thương phép; bản thân cứng cáp như tre già.",
      "color": "#48bf3f",
      "tag": "Tank trói đường thẳng",
      "values": [
        175,
        271,
        455
      ]
    },
    "lore": "Cây tre trăm đốt nghe câu thần chú liền khắc nhập thành một, khắc xuất rời ra.",
    "rig": "mau_thuong_ngan",
    "guide": "Điểm mạnh\nKhống chế đường thẳng mạnh khi xếp đúng góc; mảnh Trấn Trạch.\nĐiểm yếu\nĐường thẳng dễ tránh bằng xếp lệch góc.\nTình huống nên chọn\nKhi địch xếp thẳng hàng sau carry.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nKhiên Mai Rùa\nGiáp Đồng Cổ Loa\nDây Chuyền Cá Ông\nCách khắc chế\nĐừng dồn sát thương vào Cây Tre Trăm Đốt: dùng phá khiên của Trọng Thủy, sát thương theo phần máu, và vòng qua hàng trước bằng Thích Khách/Kỵ Sĩ để chạm carry phía sau.\nHướng chơi phù hợp\nTrấn Trạch giữ cửa · Cổ Loa pháo đài"
  },
  {
    "id": "coc_kien_troi",
    "name": "Cóc Kiện Trời",
    "cost": 2,
    "traits": [
      "co_tich",
      "tu_phap",
      "thuat_si"
    ],
    "roleLabel": "Pháp sư gọi mưa",
    "origin": "Cổ tích",
    "portrait": "assets/toon/coc_kien_troi.jpg",
    "accentColor": "#78b4ff",
    "stats": {
      "hp": 665.0,
      "ad": 50.0,
      "ap": 100.0,
      "armor": 27.0,
      "mr": 32.0,
      "as": 0.69,
      "range": 3.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Kêu Mưa Làm Ướt",
      "shortDesc": "Kêu mưa làm ướt kẻ địch trong vùng 5 giây (ướt không cộng dồn) rồi gọi một tia sấm nhỏ đánh kẻ bị ướt thấp máu nhất.",
      "color": "#3d9eff",
      "tag": "Pháp sư gọi mưa",
      "values": [
        245,
        380,
        637
      ]
    },
    "lore": "Cóc nghiến răng lên kiện trời, trời phải làm mưa cho hạ giới.",
    "rig": "thuy_tinh",
    "guide": "Điểm mạnh\nNguồn làm ướt rẻ nhất cho Tứ Pháp/Thủy Cung.\nĐiểm yếu\nSát thương thấp nếu không có Pháp Lôi đi cùng.\nTình huống nên chọn\nKhi chơi Tứ Pháp hoặc Thủy Cung ướt–sấm.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nGậy Trúc Tinh Vệ\nMũ Vua Thủy Cung\nNgọc Hút Máu\nCách khắc chế\nDồn kháng phép và khiên cho hàng trước, ám sát Cóc Kiện Trời bằng Thích Khách trước khi đủ mana; xếp đội hình tản ra để kỹ năng diện rộng trúng ít người.\nHướng chơi phù hợp\nTứ Pháp ướt–sấm · Thủy Cung phá tuyến sau"
  },
  {
    "id": "nghe_da",
    "name": "Nghê Đá",
    "cost": 2,
    "traits": [
      "co_loa",
      "tran_trach",
      "ho_ve"
    ],
    "roleLabel": "Tank trấn cửa",
    "origin": "Truyền thuyết",
    "portrait": "assets/toon/nghe_da.jpg",
    "accentColor": "#7ed9b2",
    "stats": {
      "hp": 900.0,
      "ad": 53.0,
      "ap": 100.0,
      "armor": 47.0,
      "mr": 47.0,
      "as": 0.59,
      "range": 1.0,
      "maxMana": 90.0,
      "startMana": 30
    },
    "skill": {
      "name": "Trấn Cửa Đình",
      "shortDesc": "Dựng vùng trấn cửa quanh mình 4 giây: đồng minh trong vùng giảm 12/18/28% sát thương nhận; Nghê Đá không di chuyển trong lúc trấn.",
      "color": "#5dd9b0",
      "tag": "Tank trấn cửa",
      "values": [
        110,
        170,
        286
      ]
    },
    "lore": "Nghê đá ngồi trấn cửa đình, xua tà giữ làng bình yên.",
    "rig": "son_tinh",
    "guide": "Điểm mạnh\nVùng giảm sát thương cho hàng trước Cổ Loa/Trấn Trạch.\nĐiểm yếu\nĐứng yên dễ bị vòng qua, vùng nhỏ.\nTình huống nên chọn\nKhi hàng trước cần đứng vững giữ vị trí.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nKhiên Mai Rùa\nGiáp Đồng Cổ Loa\nDây Chuyền Cá Ông\nCách khắc chế\nĐừng dồn sát thương vào Nghê Đá: dùng phá khiên của Trọng Thủy, sát thương theo phần máu, và vòng qua hàng trước bằng Thích Khách/Kỵ Sĩ để chạm carry phía sau.\nHướng chơi phù hợp\nTrấn Trạch giữ cửa · Cổ Loa pháo đài"
  },
  {
    "id": "ngua_chin_hong_mao",
    "name": "Ngựa Chín Hồng Mao",
    "cost": 2,
    "traits": [
      "co_tich",
      "hoi_lang",
      "ky_si"
    ],
    "roleLabel": "Kỵ sĩ vệt lửa",
    "origin": "Cổ tích",
    "portrait": "assets/toon/ngua_chin_hong_mao.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 770.0,
      "ad": 63.0,
      "ap": 100.0,
      "armor": 37.0,
      "mr": 32.0,
      "as": 0.79,
      "range": 1.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Chạy Vòng Lửa Hồng",
      "shortDesc": "Chạy vòng quanh đội địch để lại vệt lửa hồng 3 giây gây sát thương phép theo thời gian; đòn đầu tiên khi chạm đất làm choáng ngắn.",
      "color": "#ff5a1f",
      "tag": "Kỵ sĩ vệt lửa",
      "values": [
        185,
        287,
        481
      ]
    },
    "lore": "Ngựa chín hồng mao là sính lễ Sơn Tinh dâng vua Hùng.",
    "rig": "thanh_giong",
    "guide": "Điểm mạnh\nĐột kích diện rộng, vệt lửa ép địch đổi vị trí.\nĐiểm yếu\nMáu mỏng, vệt lửa dễ bị bước ra.\nTình huống nên chọn\nKhi địch đứng cụm và cần ép tản đội hình.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nThương Tre Ngà\nGiáp Đồng Cổ Loa\nDao Găm Hà Bá\nCách khắc chế\nĐặt một Hộ Vệ mồi ở hàng sau cùng góc carry để Ngựa Chín Hồng Mao lao vào nhầm mục tiêu; khống chế cứng ngay khi Ngựa Chín Hồng Mao vừa chạm đất.\nHướng chơi phù hợp\nHội Làng reroll"
  },
  {
    "id": "ong_but",
    "name": "Ông Bụt",
    "cost": 2,
    "traits": [
      "co_tich",
      "hoi_lang",
      "tro_chien"
    ],
    "roleLabel": "Hỗ trợ hiện hình",
    "origin": "Cổ tích",
    "portrait": "assets/toon/ong_but.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 630.0,
      "ad": 45.0,
      "ap": 100.0,
      "armor": 30.0,
      "mr": 34.0,
      "as": 0.74,
      "range": 3.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Bụt Hiện Cứu Người",
      "shortDesc": "Hiện cạnh đồng minh thấp máu nhất: thanh tẩy khống chế, dựng khiên và hồi một ít năng lượng; khiên có trần, không cộng dồn vô hạn.",
      "color": "#ffd257",
      "tag": "Hỗ trợ hiện hình",
      "values": [
        260,
        403,
        676
      ]
    },
    "lore": "Ông Bụt hiền từ hiện lên mỗi khi người hiền gặp nạn.",
    "rig": "tho_dia",
    "guide": "Điểm mạnh\nCứu người + thanh tẩy ở 2 tiền; mảnh Hội Làng.\nĐiểm yếu\nHồi chiêu dài, chỉ cứu được một người.\nTình huống nên chọn\nKhi carry hay bị khống chế dồn sát thương.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDây Chuyền Cá Ông\nChuông Chùa Hồi Mana\nKhiên Mai Rùa\nCách khắc chế\nDồn sát thương bùng nổ hạ một mục tiêu trước khi Ông Bụt kịp cứu; giảm hồi máu và ám sát Ông Bụt sớm để đội địch mất nguồn câu giờ.\nHướng chơi phù hợp\nHội Làng reroll · Sơn Thủy cứu nguy"
  },
  {
    "id": "than_tai",
    "name": "Thần Tài",
    "cost": 2,
    "traits": [
      "tu_phu",
      "phuc_loc",
      "tro_chien"
    ],
    "roleLabel": "Hỗ trợ rải lộc",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/than_tai.jpg",
    "accentColor": "#f0c54d",
    "stats": {
      "hp": 630.0,
      "ad": 45.0,
      "ap": 100.0,
      "armor": 30.0,
      "mr": 34.0,
      "as": 0.74,
      "range": 3.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Rải Lộc Vàng",
      "shortDesc": "Rải lộc vàng: đồng minh quanh mình nhận khiên vàng nhỏ, ném thỏi vàng gây choáng 1 giây kẻ địch gần nhất; thắng vòng có cơ hội thêm lộc (trần Phúc Lộc).",
      "color": "#ffb822",
      "tag": "Hỗ trợ rải lộc",
      "values": [
        145,
        225,
        377
      ]
    },
    "lore": "Thần Tài gõ cửa đầu năm, rải lộc cho nhà nào mở cửa đón.",
    "rig": "tao_quan",
    "guide": "Điểm mạnh\nKhiên + choáng + kinh tế; cầu nối Tứ Phủ/Phúc Lộc.\nĐiểm yếu\nKhiên nhỏ, choáng ngắn.\nTình huống nên chọn\nKhi đội Phúc Lộc cần thêm khống chế và khiên.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDây Chuyền Cá Ông\nChuông Chùa Hồi Mana\nKhiên Mai Rùa\nCách khắc chế\nDồn sát thương bùng nổ hạ một mục tiêu trước khi Thần Tài kịp cứu; giảm hồi máu và ám sát Thần Tài sớm để đội địch mất nguồn câu giờ.\nHướng chơi phù hợp\nPhúc Lộc kinh tế · Tứ Phủ Mẫu late-game"
  },
  {
    "id": "chu_cuoi",
    "name": "Chú Cuội",
    "cost": 3,
    "traits": [
      "co_tich",
      "nguyet_duyen",
      "cung_thu"
    ],
    "roleLabel": "Cung thủ gốc đa",
    "origin": "Cổ tích",
    "portrait": "assets/toon/chu_cuoi.jpg",
    "accentColor": "#ef82b1",
    "stats": {
      "hp": 770.0,
      "ad": 80.0,
      "ap": 100.0,
      "armor": 29.0,
      "mr": 29.0,
      "as": 0.86,
      "range": 4.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Mầm Đa Hồi Sinh",
      "shortDesc": "Trồng cây đa hồi máu nhẹ cho đồng minh quanh gốc; đồng minh đầu tiên ngã xuống gần cây đa hồi sinh 1 lần với ít máu (chỉ một lần/vòng).",
      "color": "#42c982",
      "tag": "Cung thủ gốc đa",
      "values": [
        105,
        163,
        273
      ]
    },
    "lore": "Chú Cuội ngồi gốc cây đa trên cung trăng, ngóng về trần gian.",
    "rig": "mai_an_tiem",
    "guide": "Điểm mạnh\nHồi sinh một lần đổi cục diện; mảnh Nguyệt Duyên.\nĐiểm yếu\nHồi sinh ít máu dễ bị hạ tiếp, cây đa cố định vị trí.\nTình huống nên chọn\nKhi đội Nguyệt Duyên cần bảo hiểm cho carry.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nCung Tre Thánh Gióng\nGăng Tay Chí Mạng\nMũi Tên Lông Ngỗng\nCách khắc chế\nLao thẳng vào hàng sau bằng Kỵ Sĩ/Thích Khách trước khi Chú Cuội kịp tăng tốc đánh; xếp đội hình lệch góc để Chú Cuội phải đổi mục tiêu và mất thế giữ vị trí.\nHướng chơi phù hợp\nNguyệt Duyên se duyên · Hội Làng reroll"
  },
  {
    "id": "ong_to_ba_nguyet",
    "name": "Ông Tơ Bà Nguyệt",
    "cost": 3,
    "traits": [
      "tu_phu",
      "nguyet_duyen",
      "tro_chien"
    ],
    "roleLabel": "Hỗ trợ chỉ đỏ",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/ong_to_ba_nguyet.jpg",
    "accentColor": "#ef82b1",
    "stats": {
      "hp": 880.0,
      "ad": 62.0,
      "ap": 100.0,
      "armor": 32.0,
      "mr": 36.0,
      "as": 0.76,
      "range": 3.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Chỉ Đỏ Se Duyên",
      "shortDesc": "Hai chibi một unit: chỉ đỏ nối hai đồng minh, chia đều một phần sát thương và khiên giữa hai người trong 4 giây (có trần chia).",
      "color": "#ff5286",
      "tag": "Hỗ trợ chỉ đỏ",
      "values": [
        180,
        279,
        468
      ]
    },
    "lore": "Ông Tơ Bà Nguyệt se chỉ đỏ, buộc duyên hai người thành đôi.",
    "rig": "tien_dung",
    "guide": "Điểm mạnh\nChia sát thương cứu carry; lõi Nguyệt Duyên.\nĐiểm yếu\nHai người cùng thấp máu thì chia cũng nguy.\nTình huống nên chọn\nKhi carry bị dồn sát thương một mình.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDây Chuyền Cá Ông\nChuông Chùa Hồi Mana\nKhiên Mai Rùa\nCách khắc chế\nDồn sát thương bùng nổ hạ một mục tiêu trước khi Ông Tơ Bà Nguyệt kịp cứu; giảm hồi máu và ám sát Ông Tơ Bà Nguyệt sớm để đội địch mất nguồn câu giờ.\nHướng chơi phù hợp\nNguyệt Duyên se duyên · Tứ Phủ Mẫu late-game"
  },
  {
    "id": "ca_chep_hoa_rong",
    "name": "Cá Chép Hóa Rồng",
    "cost": 3,
    "traits": [
      "thuy_cung",
      "phuc_loc",
      "dau_si"
    ],
    "roleLabel": "Đấu sĩ tích vảy",
    "origin": "Truyền thuyết",
    "portrait": "assets/toon/ca_chep_hoa_rong.jpg",
    "accentColor": "#f0c54d",
    "stats": {
      "hp": 1030.0,
      "ad": 76.0,
      "ap": 100.0,
      "armor": 36.0,
      "mr": 36.0,
      "as": 0.71,
      "range": 1.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Tích Vảy Hóa Rồng",
      "shortDesc": "Mỗi lần hạ gục tích một vảy vàng; đủ ngưỡng vảy hóa rồng trong phần còn lại của vòng: tăng máu, tốc đánh và đòn đánh gây thêm sát thương phép.",
      "color": "#ffaa24",
      "tag": "Đấu sĩ tích vảy",
      "values": [
        235,
        364,
        611
      ]
    },
    "lore": "Cá chép vượt vũ môn, hóa rồng bay lên trời.",
    "rig": "ngu_tinh",
    "guide": "Điểm mạnh\nCarry tích lũy càng đánh càng hóa rồng; cầu nối Thủy Cung/Phúc Lộc.\nĐiểm yếu\nChưa đủ vảy thì yếu, sợ bị hạ sớm.\nTình huống nên chọn\nKhi đội cần carry giữa trận tự lớn dần.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nRìu Đá Sơn Tinh\nGiáp Đồng Cổ Loa\nNgọc Hút Máu\nCách khắc chế\nKéo dài giao tranh bằng khiên và hồi máu, làm chậm để Cá Chép Hóa Rồng không chạm được carry; giảm hồi máu để cắt hút máu Đấu Sĩ.\nHướng chơi phù hợp\nPhúc Lộc kinh tế · Thủy Cung phá tuyến sau"
  },
  {
    "id": "chim_than_an_khe",
    "name": "Chim Thần Ăn Khế",
    "cost": 3,
    "traits": [
      "co_tich",
      "phuc_loc",
      "cung_thu"
    ],
    "roleLabel": "Cung thủ túi ba gang",
    "origin": "Cổ tích",
    "portrait": "assets/toon/chim_than_an_khe.jpg",
    "accentColor": "#f0c54d",
    "stats": {
      "hp": 795.0,
      "ad": 81.0,
      "ap": 100.0,
      "armor": 29.0,
      "mr": 29.0,
      "as": 0.86,
      "range": 4.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Túi Ba Gang",
      "shortDesc": "Đánh dấu mục tiêu; hạ mục tiêu bị đánh dấu có cơ hội rơi vàng (trần Phúc Lộc). Đòn đánh vào mục tiêu đánh dấu tăng sát thương.",
      "color": "#f5b82e",
      "tag": "Cung thủ túi ba gang",
      "values": [
        285,
        442,
        741
      ]
    },
    "lore": "Chim thần ăn một quả khế, trả một cục vàng, may túi ba gang mang đi mà đựng.",
    "rig": "tinh_ve",
    "guide": "Điểm mạnh\nCarry cung thủ kèm kinh tế; hợp Phúc Lộc.\nĐiểm yếu\nLộc có trần, sát thương phụ thuộc dấu.\nTình huống nên chọn\nKhi chơi Phúc Lộc và cần carry tầm xa.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nCung Tre Thánh Gióng\nGăng Tay Chí Mạng\nMũi Tên Lông Ngỗng\nCách khắc chế\nLao thẳng vào hàng sau bằng Kỵ Sĩ/Thích Khách trước khi Chim Thần Ăn Khế kịp tăng tốc đánh; xếp đội hình lệch góc để Chim Thần Ăn Khế phải đổi mục tiêu và mất thế giữ vị trí.\nHướng chơi phù hợp\nPhúc Lộc kinh tế"
  },
  {
    "id": "ma_da",
    "name": "Ma Da",
    "cost": 3,
    "traits": [
      "thuy_cung",
      "yeu_quai",
      "am_phu",
      "thich_khach"
    ],
    "roleLabel": "Sát thủ kéo xuống sông",
    "origin": "Cổ tích",
    "portrait": "assets/toon/ma_da.jpg",
    "accentColor": "#c29cff",
    "stats": {
      "hp": 815.0,
      "ad": 83.0,
      "ap": 100.0,
      "armor": 29.0,
      "mr": 29.0,
      "as": 0.91,
      "range": 1.0,
      "maxMana": 75.0,
      "startMana": 25
    },
    "skill": {
      "name": "Kéo Xuống Sông",
      "shortDesc": "Lặn xuống rồi trồi lên kéo kẻ địch xa nhất về phía mình, gây đuối nước đốt năng lượng và làm chậm; kéo/hoán vị có giảm dần khi chồng Hồn Trương Ba.",
      "color": "#4de2ed",
      "tag": "Sát thủ kéo xuống sông",
      "values": [
        225,
        349,
        585
      ]
    },
    "lore": "Ma da dưới sông kéo người thế mạng, nghe tiếng gọi thì đừng đáp.",
    "rig": "mau_thoai",
    "guide": "Điểm mạnh\nBắt carry hàng sau địch; tướng duy nhất có 2 tộc cũ + Âm Phủ.\nĐiểm yếu\nKéo nhầm tank là tự hại đội.\nTình huống nên chọn\nKhi carry địch đứng góc xa không ai chạm được.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDao Găm Hà Bá\nGăng Tay Chí Mạng\nÁo Choàng Tàng Hình\nCách khắc chế\nXếp carry vào góc, kẹp hai tướng cạnh bên chặn đường lướt của Ma Da; khiên đầu trận và khống chế diện rộng khóa sát thủ trước khi kịp dồn sát thương.\nHướng chơi phù hợp\nÂm Phủ thu hồn · Yêu Quái đổi máu"
  },
  {
    "id": "ga_chin_cua",
    "name": "Gà Chín Cựa",
    "cost": 3,
    "traits": [
      "co_tich",
      "hoi_lang",
      "dau_si"
    ],
    "roleLabel": "Đấu sĩ chín cựa",
    "origin": "Cổ tích",
    "portrait": "assets/toon/ga_chin_cua.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 1005.0,
      "ad": 75.0,
      "ap": 100.0,
      "armor": 36.0,
      "mr": 36.0,
      "as": 0.71,
      "range": 1.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Chín Cựa Chém Vòng",
      "shortDesc": "Xoay vòng chém bằng chín cựa gây sát thương vật lý quanh mình, mỗi kẻ địch trúng đòn tăng tốc đánh cho Gà Chín Cựa trong 3 giây.",
      "color": "#e84828",
      "tag": "Đấu sĩ chín cựa",
      "values": [
        245,
        380,
        637
      ]
    },
    "lore": "Gà chín cựa là sính lễ Thủy Tinh dâng vua Hùng.",
    "rig": "thanh_giong",
    "guide": "Điểm mạnh\nSát thương vòng quanh mạnh khi bị vây; mảnh Hội Làng 3 tiền.\nĐiểm yếu\nPhải đứng giữa địch mới mạnh, dễ bị dồn.\nTình huống nên chọn\nKhi địch đông quân lao vào hàng trước.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nRìu Đá Sơn Tinh\nGiáp Đồng Cổ Loa\nNgọc Hút Máu\nCách khắc chế\nKéo dài giao tranh bằng khiên và hồi máu, làm chậm để Gà Chín Cựa không chạm được carry; giảm hồi máu để cắt hút máu Đấu Sĩ.\nHướng chơi phù hợp\nHội Làng reroll"
  },
  {
    "id": "chuc_nu",
    "name": "Chức Nữ",
    "cost": 3,
    "traits": [
      "tu_bat_tu",
      "nguyet_duyen",
      "tro_chien"
    ],
    "roleLabel": "Hỗ trợ cầu Ô Thước",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/chuc_nu.jpg",
    "accentColor": "#ef82b1",
    "stats": {
      "hp": 805.0,
      "ad": 59.0,
      "ap": 100.0,
      "armor": 32.0,
      "mr": 36.0,
      "as": 0.76,
      "range": 3.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Cầu Ô Thước",
      "shortDesc": "Dựng cầu Ô Thước nối hai đồng minh: hai người có thể dịch chuyển đổi chỗ cho nhau một lần và nhận khiên; khiên có trần chia Nguyệt Duyên.",
      "color": "#7c8eff",
      "tag": "Hỗ trợ cầu Ô Thước",
      "values": [
        320,
        496,
        832
      ]
    },
    "lore": "Chức Nữ dệt vải bên sông Ngân, mỗi năm một lần cầu Ô Thước bắc qua gặp Ngưu Lang.",
    "rig": "tien_dung",
    "guide": "Điểm mạnh\nĐổi vị trí cứu carry + khiên; cầu nối Tứ Bất Tử/Nguyệt Duyên.\nĐiểm yếu\nDịch chuyển sai lúc là đưa carry vào chỗ chết.\nTình huống nên chọn\nKhi cần cứu carry bị bắt lẻ bằng đổi chỗ.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDây Chuyền Cá Ông\nChuông Chùa Hồi Mana\nKhiên Mai Rùa\nCách khắc chế\nDồn sát thương bùng nổ hạ một mục tiêu trước khi Chức Nữ kịp cứu; giảm hồi máu và ám sát Chức Nữ sớm để đội địch mất nguồn câu giờ.\nHướng chơi phù hợp\nNguyệt Duyên se duyên · Tứ Bất Tử late phá thế"
  },
  {
    "id": "phap_van",
    "name": "Pháp Vân",
    "cost": 4,
    "traits": [
      "tu_phu",
      "tu_phap",
      "thuat_si"
    ],
    "roleLabel": "Pháp sư mây mưa",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/phap_van.jpg",
    "accentColor": "#78b4ff",
    "stats": {
      "hp": 940.0,
      "ad": 77.0,
      "ap": 100.0,
      "armor": 31.0,
      "mr": 36.0,
      "as": 0.73,
      "range": 3.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Mưa Pháp Vân",
      "shortDesc": "Gọi mưa mây xanh ngọc làm ướt vùng địch lớn 5 giây, giảm kháng phép của kẻ bị ướt và hồi năng lượng cho đồng minh trong mưa.",
      "color": "#2ea8ff",
      "tag": "Pháp sư mây mưa",
      "values": [
        270,
        418,
        702
      ]
    },
    "lore": "Pháp Vân trong Tứ Pháp, mây mưa tưới mát ruộng đồng.",
    "rig": "mau_thoai",
    "guide": "Điểm mạnh\nLàm ướt diện rộng + giảm kháng phép, mở đường cho Pháp Lôi.\nĐiểm yếu\nSát thương trực tiếp thấp, cần Pháp Lôi kết hợp.\nTình huống nên chọn\nKhi chơi Tứ Pháp ướt–sấm hoặc đội phép.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nGậy Trúc Tinh Vệ\nMũ Vua Thủy Cung\nNgọc Hút Máu\nCách khắc chế\nDồn kháng phép và khiên cho hàng trước, ám sát Pháp Vân bằng Thích Khách trước khi đủ mana; xếp đội hình tản ra để kỹ năng diện rộng trúng ít người.\nHướng chơi phù hợp\nTứ Pháp ướt–sấm · Tứ Phủ Mẫu late-game"
  },
  {
    "id": "phap_loi",
    "name": "Pháp Lôi",
    "cost": 4,
    "traits": [
      "tu_phu",
      "tu_phap",
      "thuat_si"
    ],
    "roleLabel": "Pháp sư sấm sét",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/phap_loi.jpg",
    "accentColor": "#78b4ff",
    "stats": {
      "hp": 1040.0,
      "ad": 81.0,
      "ap": 100.0,
      "armor": 31.0,
      "mr": 36.0,
      "as": 0.73,
      "range": 3.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Sấm Đánh Kẻ Ướt",
      "shortDesc": "Giáng sét tím đen vào kẻ địch bị ướt thấp máu nhất gây sát thương phép lớn, lan sang mục tiêu gần; mốc Tứ Pháp 3 lan thêm 1 mục tiêu.",
      "color": "#9e4fff",
      "tag": "Pháp sư sấm sét",
      "values": [
        510,
        790,
        1326
      ]
    },
    "lore": "Pháp Lôi trong Tứ Pháp, sấm rền vang trời mùa mưa.",
    "rig": "long_vuong",
    "guide": "Điểm mạnh\nKết liễu kẻ bị ướt, sát thương bùng nổ của đội ướt–sấm.\nĐiểm yếu\nKhông ai bị ướt thì sét yếu hẳn.\nTình huống nên chọn\nKhi đã có Cóc Kiện Trời/Pháp Vân làm ướt.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nGậy Trúc Tinh Vệ\nMũ Vua Thủy Cung\nNgọc Hút Máu\nCách khắc chế\nDồn kháng phép và khiên cho hàng trước, ám sát Pháp Lôi bằng Thích Khách trước khi đủ mana; xếp đội hình tản ra để kỹ năng diện rộng trúng ít người.\nHướng chơi phù hợp\nTứ Pháp ướt–sấm"
  },
  {
    "id": "ho_phap",
    "name": "Hộ Pháp",
    "cost": 4,
    "traits": [
      "tu_phu",
      "tran_trach",
      "ho_ve"
    ],
    "roleLabel": "Tank giữ cổng chùa",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/ho_phap.jpg",
    "accentColor": "#7ed9b2",
    "stats": {
      "hp": 1250.0,
      "ad": 83.0,
      "ap": 100.0,
      "armor": 51.0,
      "mr": 51.0,
      "as": 0.63,
      "range": 1.0,
      "maxMana": 90.0,
      "startMana": 30
    },
    "skill": {
      "name": "Giữ Cổng Chùa",
      "shortDesc": "Khiêu khích kẻ địch xung quanh, miễn khống chế ngắn; đòn thứ ba gây choáng. Giáp đỏ, đứng càng lâu càng cứng.",
      "color": "#e6392e",
      "tag": "Tank giữ cổng chùa",
      "values": [
        215,
        333,
        559
      ]
    },
    "lore": "Hộ Pháp giáp đỏ đứng giữ cổng chùa, mặt dữ mà lòng hiền.",
    "rig": "cao_lo",
    "guide": "Điểm mạnh\nTank 4 tiền khiêu khích + miễn khống chế; lõi Trấn Trạch.\nĐiểm yếu\nChậm, sợ sát thương chuẩn và vòng qua.\nTình huống nên chọn\nKhi hàng trước cần một bức tường thật sự.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nKhiên Mai Rùa\nGiáp Đồng Cổ Loa\nDây Chuyền Cá Ông\nCách khắc chế\nĐừng dồn sát thương vào Hộ Pháp: dùng phá khiên của Trọng Thủy, sát thương theo phần máu, và vòng qua hàng trước bằng Thích Khách/Kỵ Sĩ để chạm carry phía sau.\nHướng chơi phù hợp\nTrấn Trạch giữ cửa · Tứ Phủ Mẫu late-game"
  },
  {
    "id": "trau_vang_ho_tay",
    "name": "Trâu Vàng Hồ Tây",
    "cost": 4,
    "traits": [
      "thuy_cung",
      "phuc_loc",
      "ho_ve"
    ],
    "roleLabel": "Tank sóng hồ",
    "origin": "Truyền thuyết",
    "portrait": "assets/toon/trau_vang_ho_tay.jpg",
    "accentColor": "#f0c54d",
    "stats": {
      "hp": 1275.0,
      "ad": 84.0,
      "ap": 100.0,
      "armor": 51.0,
      "mr": 51.0,
      "as": 0.63,
      "range": 1.0,
      "maxMana": 90.0,
      "startMana": 30
    },
    "skill": {
      "name": "Lao Sóng Hồ Tây",
      "shortDesc": "Lao theo sóng đẩy lùi kẻ địch trên đường; càng ít máu giáp càng dày. Hạ gục có cơ hội rơi lộc (trần Phúc Lộc).",
      "color": "#ffb428",
      "tag": "Tank sóng hồ",
      "values": [
        350,
        542,
        910
      ]
    },
    "lore": "Trâu vàng nghe tiếng chuông đồng, lồng lên chạy xuống Hồ Tây.",
    "rig": "son_tinh",
    "guide": "Điểm mạnh\nTank đẩy lùi + càng yếu càng trâu; cầu nối Thủy Cung/Phúc Lộc.\nĐiểm yếu\nĐẩy lùi có thể cứu địch khỏi vùng sát thương của đội mình.\nTình huống nên chọn\nKhi cần tank phá đội hình địch.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nKhiên Mai Rùa\nGiáp Đồng Cổ Loa\nDây Chuyền Cá Ông\nCách khắc chế\nĐừng dồn sát thương vào Trâu Vàng Hồ Tây: dùng phá khiên của Trọng Thủy, sát thương theo phần máu, và vòng qua hàng trước bằng Thích Khách/Kỵ Sĩ để chạm carry phía sau.\nHướng chơi phù hợp\nPhúc Lộc kinh tế · Thủy Cung phá tuyến sau"
  },
  {
    "id": "hon_truong_ba",
    "name": "Hồn Trương Ba",
    "cost": 4,
    "traits": [
      "co_tich",
      "am_phu",
      "thuat_si"
    ],
    "roleLabel": "Pháp sư hoán hồn",
    "origin": "Cổ tích",
    "portrait": "assets/toon/hon_truong_ba.jpg",
    "accentColor": "#c29cff",
    "stats": {
      "hp": 965.0,
      "ad": 78.0,
      "ap": 100.0,
      "armor": 31.0,
      "mr": 36.0,
      "as": 0.73,
      "range": 3.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Hoán Hồn Đổi Xác",
      "shortDesc": "Hoán đổi vị trí và một phần chỉ số với kẻ địch mạnh nhất trong vài giây; kéo/hoán vị giảm dần khi chồng Ma Da.",
      "color": "#a86bff",
      "tag": "Pháp sư hoán hồn",
      "values": [
        315,
        488,
        819
      ]
    },
    "lore": "Hồn Trương Ba nhập xác anh hàng thịt, sống tiếp một đời dang dở.",
    "rig": "chu_dong_tu",
    "guide": "Điểm mạnh\nĐảo vị trí carry địch vào giữa đội mình; lõi Âm Phủ.\nĐiểm yếu\nHoán nhầm lúc là tự đưa mình vào hàng sau địch.\nTình huống nên chọn\nKhi một carry địch gánh cả đội hắn.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nGậy Trúc Tinh Vệ\nMũ Vua Thủy Cung\nNgọc Hút Máu\nCách khắc chế\nDồn kháng phép và khiên cho hàng trước, ám sát Hồn Trương Ba bằng Thích Khách trước khi đủ mana; xếp đội hình tản ra để kỹ năng diện rộng trúng ít người.\nHướng chơi phù hợp\nÂm Phủ thu hồn"
  },
  {
    "id": "bach_ke_tinh",
    "name": "Bạch Kê Tinh",
    "cost": 4,
    "traits": [
      "yeu_quai",
      "hoi_lang",
      "dau_si"
    ],
    "roleLabel": "Đấu sĩ gáy sáng",
    "origin": "Cổ tích",
    "portrait": "assets/toon/bach_ke_tinh.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 1205.0,
      "ad": 92.0,
      "ap": 100.0,
      "armor": 38.0,
      "mr": 38.0,
      "as": 0.73,
      "range": 1.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Gáy Tan Bóng Đêm",
      "shortDesc": "Gáy vang làm mù và sợ hãi kẻ địch xung quanh (sợ hãi giảm dần khi chồng Ông Ba Bị), đội mình tăng tốc đánh và kháng khống chế ngắn.",
      "color": "#ffaa33",
      "tag": "Đấu sĩ gáy sáng",
      "values": [
        265,
        411,
        689
      ]
    },
    "lore": "Bạch Kê Tinh gáy một tiếng, bóng đêm tan, yêu ma lộ hình.",
    "rig": "au_co",
    "guide": "Điểm mạnh\nKhống chế + buff đội; mảnh Hội Làng 4 tiền.\nĐiểm yếu\nPhải đứng gần địch mới gáy trúng.\nTình huống nên chọn\nKhi đội Hội Làng cần mở giao tranh.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nRìu Đá Sơn Tinh\nGiáp Đồng Cổ Loa\nNgọc Hút Máu\nCách khắc chế\nKéo dài giao tranh bằng khiên và hồi máu, làm chậm để Bạch Kê Tinh không chạm được carry; giảm hồi máu để cắt hút máu Đấu Sĩ.\nHướng chơi phù hợp\nHội Làng reroll · Yêu Quái đổi máu"
  },
  {
    "id": "chim_lac",
    "name": "Chim Lạc",
    "cost": 5,
    "traits": [
      "son_thuy",
      "hoi_lang",
      "cung_thu"
    ],
    "roleLabel": "Cung thủ trống đồng",
    "origin": "Truyền thuyết",
    "portrait": "assets/toon/chim_lac.jpg",
    "accentColor": "#eb8652",
    "stats": {
      "hp": 1195.0,
      "ad": 116.0,
      "ap": 100.0,
      "armor": 33.0,
      "mr": 33.0,
      "as": 0.9,
      "range": 4.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Mưa Lông Vũ Trống Đồng",
      "shortDesc": "Bay lên không bị chọn mục tiêu trong thời gian ngắn, thả mưa lông vũ hoa văn trống đồng xuống vùng địch; toàn đội tăng tốc đánh khi Chim Lạc còn bay.",
      "color": "#ffbf38",
      "tag": "Cung thủ trống đồng",
      "values": [
        510,
        790,
        1326
      ]
    },
    "lore": "Chim Lạc trên mặt trống đồng Đông Sơn, biểu tượng của người Việt cổ.",
    "rig": "mau_thuong_thien",
    "guide": "Điểm mạnh\nCarry 5 tiền bay tránh bị bắt, buff tốc đánh cả đội.\nĐiểm yếu\nHết bay là mục tiêu mỏng manh, mana cao.\nTình huống nên chọn\nKhi đội Hội Làng/Sơn Thủy cần carry chốt late.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nCung Tre Thánh Gióng\nGăng Tay Chí Mạng\nMũi Tên Lông Ngỗng\nCách khắc chế\nLao thẳng vào hàng sau bằng Kỵ Sĩ/Thích Khách trước khi Chim Lạc kịp tăng tốc đánh; xếp đội hình lệch góc để Chim Lạc phải đổi mục tiêu và mất thế giữ vị trí.\nHướng chơi phù hợp\nHội Làng reroll · Sơn Thủy cứu nguy"
  },
  {
    "id": "diem_vuong",
    "name": "Diêm Vương",
    "cost": 5,
    "traits": [
      "tu_phu",
      "am_phu",
      "thuat_si"
    ],
    "roleLabel": "Pháp sư sổ sinh tử",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/diem_vuong.jpg",
    "accentColor": "#c29cff",
    "stats": {
      "hp": 1290.0,
      "ad": 101.0,
      "ap": 100.0,
      "armor": 33.0,
      "mr": 38.0,
      "as": 0.75,
      "range": 3.0,
      "maxMana": 80.0,
      "startMana": 26
    },
    "skill": {
      "name": "Sổ Sinh Tử",
      "shortDesc": "Ghi tên kẻ địch thấp máu nhất vào Sổ Sinh Tử: sau thời gian chờ, gây sát thương chuẩn theo máu đã mất của hắn; khiên/hồi máu kịp thời khắc chế được.",
      "color": "#e8a832",
      "tag": "Pháp sư sổ sinh tử",
      "values": [
        380,
        589,
        988
      ]
    },
    "lore": "Diêm Vương giữ Sổ Sinh Tử nơi âm phủ, ghi thọ mệnh muôn loài.",
    "rig": "long_vuong",
    "guide": "Điểm mạnh\nKết liễu xuyên khiên theo máu đã mất; chốt Âm Phủ. Thể hiện trang trọng.\nĐiểm yếu\nCó thời gian chờ, bị khiên/hồi máu cứu kịp là hụt.\nTình huống nên chọn\nKhi địch nhiều khiên/hồi máu câu giờ.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nGậy Trúc Tinh Vệ\nMũ Vua Thủy Cung\nNgọc Hút Máu\nCách khắc chế\nDồn kháng phép và khiên cho hàng trước, ám sát Diêm Vương bằng Thích Khách trước khi đủ mana; xếp đội hình tản ra để kỹ năng diện rộng trúng ít người.\nHướng chơi phù hợp\nÂm Phủ thu hồn · Tứ Phủ Mẫu late-game"
  },
  {
    "id": "ky_lan",
    "name": "Kỳ Lân",
    "cost": 5,
    "traits": [
      "son_thuy",
      "phuc_loc",
      "tro_chien"
    ],
    "roleLabel": "Hỗ trợ chỉnh vận",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/ky_lan.jpg",
    "accentColor": "#f0c54d",
    "stats": {
      "hp": 1305.0,
      "ad": 98.0,
      "ap": 100.0,
      "armor": 36.0,
      "mr": 40.0,
      "as": 0.8,
      "range": 3.0,
      "maxMana": 70.0,
      "startMana": 23
    },
    "skill": {
      "name": "Kỳ Lân Giáng Phúc",
      "shortDesc": "Giáng phúc chỉnh vận: tăng cơ hội shop xuất hiện tướng đội đang cần trong các lần roll tiếp theo (có trần), đồng thời hồi máu và khiên nhẹ cho đồng minh quanh mình.",
      "color": "#22e09d",
      "tag": "Hỗ trợ chỉnh vận",
      "values": [
        385,
        597,
        1001
      ]
    },
    "lore": "Kỳ Lân xuất hiện nơi có thánh nhân, mang điềm lành thái bình.",
    "rig": "lac_long_quan",
    "guide": "Điểm mạnh\nChỉnh shop độc nhất; chốt Phúc Lộc. Kinh tế có trần, không phá pool.\nĐiểm yếu\nKhông gánh sát thương, giá trị phụ thuộc roll sau đó.\nTình huống nên chọn\nKhi đội thiếu một mảnh chốt và còn vàng roll.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nDây Chuyền Cá Ông\nChuông Chùa Hồi Mana\nKhiên Mai Rùa\nCách khắc chế\nDồn sát thương bùng nổ hạ một mục tiêu trước khi Kỳ Lân kịp cứu; giảm hồi máu và ám sát Kỳ Lân sớm để đội địch mất nguồn câu giờ.\nHướng chơi phù hợp\nPhúc Lộc kinh tế · Sơn Thủy cứu nguy"
  },
  {
    "id": "than_tru_troi",
    "name": "Thần Trụ Trời",
    "cost": 5,
    "traits": [
      "son_thuy",
      "tran_trach",
      "ho_ve"
    ],
    "roleLabel": "Tank dựng cột trời",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/than_tru_troi.jpg",
    "accentColor": "#7ed9b2",
    "stats": {
      "hp": 1500.0,
      "ad": 103.0,
      "ap": 100.0,
      "armor": 53.0,
      "mr": 53.0,
      "as": 0.65,
      "range": 1.0,
      "maxMana": 90.0,
      "startMana": 30
    },
    "skill": {
      "name": "Dựng Cột Chống Trời",
      "shortDesc": "Dựng cột chống trời hất tung kẻ địch quanh cột; đồng minh gần cột tăng tầm đánh và tốc độ đánh trong lúc cột còn đứng.",
      "color": "#48dba2",
      "tag": "Tank dựng cột trời",
      "values": [
        490,
        760,
        1274
      ]
    },
    "lore": "Thần Trụ Trời dựng cột đá chống trời, đất trời phân định từ đó.",
    "rig": "son_tinh",
    "guide": "Điểm mạnh\nĐịa hình + buff tầm/tốc đánh; chốt Trấn Trạch/Sơn Thủy.\nĐiểm yếu\nCột cố định, đội phải đứng quanh cột mới hưởng lợi.\nTình huống nên chọn\nKhi đội tầm xa cần điểm tựa giữ vị trí.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nKhiên Mai Rùa\nGiáp Đồng Cổ Loa\nDây Chuyền Cá Ông\nCách khắc chế\nĐừng dồn sát thương vào Thần Trụ Trời: dùng phá khiên của Trọng Thủy, sát thương theo phần máu, và vòng qua hàng trước bằng Thích Khách/Kỵ Sĩ để chạm carry phía sau.\nHướng chơi phù hợp\nTrấn Trạch giữ cửa · Sơn Thủy cứu nguy"
  },
  {
    "id": "doc_cuoc",
    "name": "Độc Cước",
    "cost": 4,
    "traits": [
      "son_thuy",
      "ho_ve",
      "tro_chien",
      "doc_cuoc"
    ],
    "roleLabel": "Sơn trụ bờ / Thủy lướt bè theo đội hình",
    "origin": "Thần thoại & tín ngưỡng",
    "portrait": "assets/toon/doc_cuoc.jpg",
    "accentColor": "#2fbfae",
    "stats": {
      "hp": 1150.0,
      "ad": 86.0,
      "ap": 100.0,
      "armor": 45.0,
      "mr": 45.0,
      "as": 0.63,
      "range": 1.0,
      "maxMana": 90.0,
      "startMana": 0
    },
    "skill": {
      "name": "Trụ Bờ – Lướt Bè",
      "shortDesc": "Hệ độc nhất Nhất Thể Song Thân: biến đổi toàn thân theo đội hình hiện tại (tính các đồng minh khác trên bàn). Đội thiên chống chịu (Hộ Vệ, Đấu Sĩ, Trấn Trạch) hoặc cân bằng hóa dạng Sơn (HP 1150, giáp 45, mana 0/90): Trụ Bờ dựng khiên 500/750/1200, giảm 25% sát thương nhận, khiêu khích địch trong 2 ô, đồng minh sau lưng giảm 15% sát thương tầm xa, hết trụ sóng đất 180/270/450. Đội thiên tuyến sau/hỗ trợ (Trợ Chiến, Thuật Sĩ, Cung Thủ, Thủy Cung) hóa dạng Thủy (HP 950, giáp 35, kháng phép 40, mana 30/80): Lướt Bè lướt tới đồng minh thấp máu nhất, khiên 380/560/900 cho đồng minh và 50% cho bản thân, đẩy lùi + làm chậm 30% địch xung quanh, gây 220/330/550 sát thương và hồi 120/180/300 mỗi lần lướt. Khiên không cộng dồn vô hạn, tổng giảm sát thương tối đa 45%.",
      "color": "#2fbfae",
      "tag": "Nhất Thể Song Thân",
      "values": [
        500,
        750,
        1200
      ]
    },
    "lore": "Thần Sầm Sơn oai phong hiển linh hai dạng theo thế trận: theo tướng chống chịu thì hóa Sơn trụ bờ, theo tướng phép/trợ chiến thì hóa Thủy lướt bè.",
    "rig": "son_tinh",
    "guide": "Điểm mạnh\nMột tướng hai dạng nguyên vẹn tự đổi theo đội hình hiện tại: nhiều tank hóa Sơn trụ bờ, nhiều tuyến sau hóa Thủy lướt bè cứu carry.\nĐiểm yếu\nDạng khóa khi vào giao tranh nên đổi quân phải chuẩn bị trước; dạng Thủy mỏng, dạng Sơn ít sát thương.\nTình huống nên chọn\nKhi đội Sơn Thủy/Hộ Vệ/Trợ Chiến cần mảnh 4 tiền linh hoạt tùy bài.\nChỉ số phác thảo (1 sao)\nTrang bị hợp\nKhiên Mai Rùa\nGiáp Đồng Cổ Loa\nDây Chuyền Cá Ông\nCách khắc chế\nDạng Sơn: đừng dồn vào khiên Trụ Bờ, vòng qua bằng Thích Khách/Kỵ Sĩ. Dạng Thủy: bắt lẻ hàng sau trước khi kịp Lướt Bè.\nHướng chơi phù hợp\nSơn Thủy cứu nguy · Hộ Vệ giữ tuyến"
  }
];
export const HERO_LIST: HeroDef[] = [
  {
    id: 'kim_quy',
    name: 'Kim Quy',
    cost: 1,
    traits: ['son_thuy', 'ho_ve'],
    roleLabel: 'Hộ vệ tiên phong',
    origin: 'Truyền thuyết',
    accentColor: '#e5bd58',
    portrait: 'assets/toon/kim_quy.jpg',
    stats: {
      hp: 800.0,
      ad: 45.0,
      ap: 100.0,
      armor: 45.0,
      mr: 45.0,
      as: 0.57,
      range: 1.0,
      maxMana: 90.0,
      startMana: 30,
    },
    skill: {
      name: 'Hồ Nước Cổ Loa',
      shortDesc:
        'Tạo vùng hồ quanh mình 4 giây làm chậm kẻ địch 30%. Khi bị hạ, Kim Quy trả gươm cho carry đồng minh gần nhất: +30% sát thương trong 4 giây, không cộng dồn.',
      color: '#e5bd58',
      values: [30, 30, 30],
      tag: 'Hộ vệ',
    },
    lore: 'Giữa sóng dữ, Kim Quy vẫn vững vàng che chở quân mình. Khi ngã xuống, thần trao lại gươm báu cho người tiếp bước.',
  },
  {
    id: 'thach_sanh',
    name: 'Thạch Sanh',
    cost: 1,
    traits: ['co_tich', 'dau_si'],
    roleLabel: 'Đấu sĩ tích lũy',
    origin: 'Cổ tích',
    accentColor: '#f0ab45',
    portrait: 'assets/toon/thach_sanh.jpg',
    stats: {
      hp: 705.0,
      ad: 52.0,
      ap: 100.0,
      armor: 32.0,
      mr: 32.0,
      as: 0.67,
      range: 1.0,
      maxMana: 80.0,
      startMana: 0,
    },
    skill: {
      name: 'Đánh Càng Lâu Càng Đau',
      shortDesc:
        'Mỗi đòn đánh liên tiếp vào cùng một mục tiêu tăng thêm 8/12/20% sát thương, cộng dồn tối đa 6 lần; đổi mục tiêu thì mất cộng dồn.',
      color: '#f0ab45',
      values: [8, 12, 20],
      tag: 'Đấu sĩ',
    },
    lore: 'Carry reroll đánh một mục tiêu càng lâu càng đau.',
  },
  {
    id: 'tam',
    name: 'Tấm',
    cost: 1,
    traits: ['co_tich', 'tro_chien'],
    roleLabel: 'Hỗ trợ biến hình',
    origin: 'Cổ tích',
    accentColor: '#f9be6b',
    portrait: 'assets/toon/tam.jpg',
    stats: {
      hp: 530.0,
      ad: 37.0,
      ap: 100.0,
      armor: 28.0,
      mr: 32.0,
      as: 0.72,
      range: 3.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Hóa Chim Vàng Anh',
      shortDesc:
        'Biến hình né mọi đòn trong 1.5/2/2.5 giây và hồi 150/225/400 máu cho đồng minh thấp máu nhất. Hồi chiêu dài, chỉ dùng được ít lần mỗi vòng.',
      color: '#f9be6b',
      values: [150, 225, 400],
      tag: 'Hỗ trợ',
    },
    lore: 'Hỗ trợ biến hình né đòn kèm hồi máu cứu người.',
  },
  {
    id: 'tao_quan',
    name: 'Táo Quân',
    cost: 1,
    traits: ['tu_phu', 'ho_ve'],
    roleLabel: 'Tank bếp lửa',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#fc6846',
    portrait: 'assets/toon/tao_quan.jpg',
    stats: {
      hp: 775.0,
      ad: 44.0,
      ap: 100.0,
      armor: 45.0,
      mr: 45.0,
      as: 0.57,
      range: 1.0,
      maxMana: 90.0,
      startMana: 30,
    },
    skill: {
      name: 'Bếp Lửa Ấm Nhà',
      shortDesc:
        'Dựng vùng bếp lửa nhỏ quanh mình 4 giây: đồng minh trong vùng hồi máu thật nhẹ mỗi giây, kẻ địch bước vào bị làm chậm 25%. Hồi máu có giới hạn để không chồng vai cứu nạn với Cá Ông.',
      color: '#fc6846',
      values: [23, 34, 56],
      tag: 'Tank bếp',
    },
    lore: 'Giữ vùng bếp lửa làm chậm địch bước vào; hồi máu thật nhẹ, vai chính là giữ vùng.',
  },
  {
    id: 'tho_dia',
    name: 'Thổ Địa',
    cost: 1,
    traits: ['tu_phu', 'tro_chien'],
    roleLabel: 'Hỗ trợ giữ đất',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#d89643',
    portrait: 'assets/toon/tho_dia.jpg',
    stats: {
      hp: 555.0,
      ad: 38.0,
      ap: 100.0,
      armor: 28.0,
      mr: 32.0,
      as: 0.72,
      range: 3.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Giữ Đất Hồi Mana',
      shortDesc:
        'Hồi 40/60/100 mana cho một đồng minh (ưu tiên carry chưa đầy mana). Hồi chiêu dài và có giới hạn mỗi vòng để không spam kỹ năng.',
      color: '#d89643',
      values: [40, 60, 100],
      tag: 'Hỗ trợ',
    },
    lore: 'Hồi mana cho đúng carry cần tung chiêu sớm.',
  },
  {
    id: 'da_trang',
    name: 'Dã Tràng',
    cost: 1,
    traits: ['son_thuy', 'dau_si'],
    roleLabel: 'Đấu sĩ tạo khiên',
    origin: 'Truyền thuyết',
    accentColor: '#e4af6d',
    portrait: 'assets/toon/da_trang.jpg',
    stats: {
      hp: 730.0,
      ad: 53.0,
      ap: 100.0,
      armor: 32.0,
      mr: 32.0,
      as: 0.67,
      range: 1.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Xúc Cát Lấp Biển',
      shortDesc:
        'Xúc cát tạo khiên nhỏ 180/270/480 cho bản thân và đồng minh cạnh bên trong 3 giây; khiên không cộng dồn với khiên Sơn Thủy, lấy khiên lớn hơn.',
      color: '#e4af6d',
      values: [180, 270, 480],
      tag: 'Đấu sĩ',
    },
    lore: 'Mảnh Sơn Thủy rẻ nhất, khiên cát đều đặn cho hàng trước.',
  },
  {
    id: 'ngu_tinh',
    name: 'Ngư Tinh',
    cost: 1,
    traits: ['yeu_quai', 'thuy_cung', 'thich_khach'],
    roleLabel: 'Sát thủ cắn carry',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#408dcb',
    portrait: 'assets/toon/ngu_tinh.jpg',
    stats: {
      hp: 440.0,
      ad: 57.0,
      ap: 100.0,
      armor: 25.0,
      mr: 25.0,
      as: 0.87,
      range: 1.0,
      maxMana: 75.0,
      startMana: 25,
    },
    skill: {
      name: 'Lướt Sóng Cắn Mồi',
      shortDesc:
        'Lướt ra sau lưng carry địch thấp máu nhất, cắn gây 220/330/600 sát thương vật lý; nếu hạ gục, hồi 30% máu đã mất.',
      color: '#408dcb',
      values: [220, 330, 600],
      tag: 'Sát thủ',
    },
    lore: 'Sát thủ 1 tiền lướt cắn carry thấp máu sau lưng địch.',
  },
  {
    id: 'au_co',
    name: 'Âu Cơ',
    cost: 2,
    traits: ['son_thuy', 'tro_chien'],
    roleLabel: 'Hỗ trợ khởi nguồn',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#ffcdbb',
    portrait: 'assets/toon/au_co.jpg',
    stats: {
      hp: 730.0,
      ad: 49.0,
      ap: 100.0,
      armor: 30.0,
      mr: 34.0,
      as: 0.74,
      range: 3.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Bọc Trăm Trứng',
      shortDesc:
        'Tăng 20/30/50% tốc độ đánh cho toàn đội trong 4 giây (không cộng dồn với buff tốc đánh của Mẫu Thượng Thiên) và hồi máu nhẹ 120/180/320 cho đồng minh xung quanh.',
      color: '#ffcdbb',
      values: [120, 180, 320],
      tag: 'Hỗ trợ',
    },
    lore: 'Buff tốc đánh toàn đội là chính; hồi máu chỉ nhẹ phụ thêm, không phải tướng cứu người.',
  },
  {
    id: 'lac_long_quan',
    name: 'Lạc Long Quân',
    cost: 2,
    traits: ['son_thuy', 'thuy_cung', 'dau_si'],
    roleLabel: 'Đấu sĩ phép lướt sóng',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#4bdbde',
    portrait: 'assets/toon/lac_long_quan.jpg',
    stats: {
      hp: 905.0,
      ad: 64.0,
      ap: 100.0,
      armor: 34.0,
      mr: 34.0,
      as: 0.69,
      range: 1.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Lướt Sóng Vào Hàng Giữa',
      shortDesc:
        'Lướt sóng vào hàng giữa địch, gây 240/360/650 sát thương phép quanh điểm đáp và nhận khiên bằng 40% sát thương gây ra.',
      color: '#4bdbde',
      values: [240, 360, 650],
      tag: 'Đấu sĩ',
    },
    lore: 'Đấu sĩ phép lướt sóng phá đội hình từ hàng giữa.',
  },
  {
    id: 'mai_an_tiem',
    name: 'Mai An Tiêm',
    cost: 2,
    traits: ['co_tich', 'cung_thu'],
    roleLabel: 'Xạ thủ dưa hấu',
    origin: 'Cổ tích',
    accentColor: '#ed6856',
    portrait: 'assets/toon/mai_an_tiem.jpg',
    stats: {
      hp: 670.0,
      ad: 69.0,
      ap: 100.0,
      armor: 27.0,
      mr: 27.0,
      as: 0.84,
      range: 4.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Ném Dưa Hấu Nổ Lan',
      shortDesc:
        'Ném dưa hấu vào vùng địch đông nhất, nổ lan gây 165/250/440 sát thương vật lý ở tâm. Địch cách 1 ô chịu 55%, cách 2 ô chịu 10%.',
      color: '#ed6856',
      values: [165, 250, 440],
      tag: 'Xạ thủ',
    },
    lore: 'Carry reroll ném dưa nổ lan vào vùng đông nhất.',
  },
  {
    id: 'my_chau',
    name: 'Mỵ Châu',
    cost: 2,
    traits: ['co_loa', 'tro_chien'],
    roleLabel: 'Hỗ trợ đánh dấu',
    origin: 'Truyền thuyết',
    accentColor: '#fdc3cc',
    portrait: 'assets/toon/my_chau.jpg',
    stats: {
      hp: 680.0,
      ad: 47.0,
      ap: 100.0,
      armor: 30.0,
      mr: 34.0,
      as: 0.74,
      range: 3.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Lông Ngỗng Dẫn Đường',
      shortDesc:
        'Rải lông ngỗng đánh dấu 3 kẻ địch trong 5 giây: chúng nhận thêm 15/20/30% sát thương từ mọi nguồn và bị lộ vị trí cho dàn nỏ Cổ Loa.',
      color: '#fdc3cc',
      values: [15, 20, 30],
      tag: 'Hỗ trợ',
    },
    lore: 'Đánh dấu nhân sát thương cho cả đội chỉ với 2 tiền.',
  },
  {
    id: 'trong_thuy',
    name: 'Trọng Thủy',
    cost: 2,
    traits: ['co_loa', 'dau_si'],
    roleLabel: 'Đấu sĩ phá khiên',
    origin: 'Truyền thuyết',
    accentColor: '#868cec',
    portrait: 'assets/toon/trong_thuy.jpg',
    stats: {
      hp: 880.0,
      ad: 63.0,
      ap: 100.0,
      armor: 34.0,
      mr: 34.0,
      as: 0.69,
      range: 1.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Phá Khiên Cổ Loa',
      shortDesc:
        'Đòn đánh và kỹ năng phá khiên địch: gây thêm 150/225/400 sát thương lên mục tiêu đang có khiên và xóa khiên của chúng. Không gắn hệ Yêu Quái.',
      color: '#868cec',
      values: [150, 225, 400],
      tag: 'Đấu sĩ',
    },
    lore: 'Phá khiên địch, khắc tinh của đội khiên Sơn Thủy.',
  },
  {
    id: 'chu_dong_tu',
    name: 'Chử Đồng Tử',
    cost: 2,
    traits: ['tu_bat_tu', 'tro_chien'],
    roleLabel: 'Hỗ trợ vùng hồi máu',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#92e085',
    portrait: 'assets/toon/chu_dong_tu.jpg',
    stats: {
      hp: 680.0,
      ad: 47.0,
      ap: 100.0,
      armor: 30.0,
      mr: 34.0,
      as: 0.74,
      range: 3.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Đầm Lầy Tiên Cảnh',
      shortDesc:
        'Dựng vùng đầm lầy quanh đồng minh thấp máu nhất trong 5 giây: đồng minh trong vùng hồi 60/90/160 máu mỗi giây, kẻ địch bước vào bị làm chậm.',
      color: '#92e085',
      values: [60, 90, 160],
      tag: 'Hỗ trợ',
    },
    lore: 'Hồi máu theo thời gian trong đầm lầy — hồi bền, không cứu sốc như Cá Ông.',
  },
  {
    id: 'tien_dung',
    name: 'Tiên Dung',
    cost: 2,
    traits: ['son_thuy', 'tro_chien'],
    roleLabel: 'Hỗ trợ khiên phản đòn',
    origin: 'Truyền thuyết',
    accentColor: '#f4ade4',
    portrait: 'assets/toon/tien_dung.jpg',
    stats: {
      hp: 680.0,
      ad: 47.0,
      ap: 100.0,
      armor: 30.0,
      mr: 34.0,
      as: 0.74,
      range: 3.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Khiên Lụa Che Chở',
      shortDesc:
        'Tạo khiên 220/330/600 cho đồng minh thấp máu nhất trong 4 giây; khi khiên vỡ, gây sát thương phép quanh đồng minh đó. Khiên không cộng dồn vô hạn.',
      color: '#f4ade4',
      values: [220, 330, 600],
      tag: 'Hỗ trợ',
    },
    lore: 'Khiên vỡ gây sát thương phản đòn, không hồi máu — khiên tấn công, khác hẳn Cá Ông.',
  },
  {
    id: 'tinh_ve',
    name: 'Tinh Vệ',
    cost: 3,
    traits: ['son_thuy', 'thuat_si'],
    roleLabel: 'Carry phép lấp biển',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#fe785a',
    portrait: 'assets/toon/tinh_ve.jpg',
    stats: {
      hp: 840.0,
      ad: 64.0,
      ap: 100.0,
      armor: 29.0,
      mr: 34.0,
      as: 0.71,
      range: 3.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Ngậm Đá Lấp Biển',
      shortDesc:
        'Tích tối đa 24 viên đá (một viên mỗi 2 giây), rồi thả bãi đá xuống vùng địch: tổng 500/750/1400 sát thương phép, mỗi viên đá cộng thêm 12% tổng sát thương, chia đều cho kẻ địch trong vùng. Càng ít địch trong vùng, mỗi kẻ ăn đá càng đau.',
      color: '#fe785a',
      values: [500, 750, 1400],
      tag: 'Carry phép',
    },
    lore: 'Carry phép tích đá, bãi đá chia đều lật kèo cuối trận.',
  },
  {
    id: 'an_duong_vuong',
    name: 'An Dương Vương',
    cost: 3,
    traits: ['co_loa', 'cung_thu'],
    roleLabel: 'Xạ thủ nỏ thần',
    origin: 'Truyền thuyết',
    accentColor: '#f5c24f',
    portrait: 'assets/toon/an_duong_vuong.jpg',
    stats: {
      hp: 770.0,
      ad: 80.0,
      ap: 100.0,
      armor: 29.0,
      mr: 29.0,
      as: 0.86,
      range: 4.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Nỏ Thần Xuyên Hàng',
      shortDesc:
        'Bắn mũi tên nỏ thần xuyên thẳng một hàng địch gây 380/570/1050 sát thương vật lý; mạnh hơn khi An Dương Vương giữ nguyên vị trí từ đầu giao tranh.',
      color: '#f5c24f',
      values: [380, 570, 1050],
      tag: 'Xạ thủ',
    },
    lore: 'Nỏ thần xuyên hàng, mạnh nhất khi giữ nguyên vị trí.',
  },
  {
    id: 'cao_lo',
    name: 'Cao Lỗ',
    cost: 3,
    traits: ['co_loa', 'tro_chien'],
    roleLabel: 'Hỗ trợ tháp nỏ',
    origin: 'Truyền thuyết',
    accentColor: '#d78c4c',
    portrait: 'assets/toon/cao_lo.jpg',
    stats: {
      hp: 805.0,
      ad: 59.0,
      ap: 100.0,
      armor: 32.0,
      mr: 36.0,
      as: 0.76,
      range: 3.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Dựng Tháp Nỏ',
      shortDesc:
        'Dựng tháp nỏ ở ô trống phía sau đội hình: tháp không chiếm ô đội, có máu riêng theo sao và phá được, bắn phụ kẻ địch gần nhất. Thánh Gióng lao vào tướng, không tự phá tháp trước trừ khi tháp là mục tiêu gần nhất sau lao.',
      color: '#d78c4c',
      values: [450, 740, 1310],
      tag: 'Hỗ trợ',
    },
    lore: 'Tháp nỏ bắn phụ không chiếm ô đội.',
  },
  {
    id: 'ha_ba',
    name: 'Hà Bá',
    cost: 3,
    traits: ['thuy_cung', 'thich_khach'],
    roleLabel: 'Sát thủ lặn sâu',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#3698bf',
    portrait: 'assets/toon/ha_ba.jpg',
    stats: {
      hp: 765.0,
      ad: 81.0,
      ap: 100.0,
      armor: 29.0,
      mr: 29.0,
      as: 0.91,
      range: 1.0,
      maxMana: 75.0,
      startMana: 25,
    },
    skill: {
      name: 'Lặn Sâu Trồi Sau Lưng',
      shortDesc:
        'Lặn sâu xuống nước rồi trồi sau lưng carry địch, gây 380/570/1050 sát thương vật lý và giảm 30% giáp mục tiêu trong 4 giây.',
      color: '#3698bf',
      values: [380, 570, 1050],
      tag: 'Sát thủ',
    },
    lore: 'Sát thủ lặn sâu trồi sau lưng carry địch.',
  },
  {
    id: 'thuong_luong',
    name: 'Thuồng Luồng',
    cost: 3,
    traits: ['yeu_quai', 'thuy_cung', 'ho_ve'],
    roleLabel: 'Tank quẫy sóng',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#29b28a',
    portrait: 'assets/toon/thuong_luong.jpg',
    stats: {
      hp: 1050.0,
      ad: 66.0,
      ap: 100.0,
      armor: 49.0,
      mr: 49.0,
      as: 0.61,
      range: 1.0,
      maxMana: 90.0,
      startMana: 30,
    },
    skill: {
      name: 'Quẫy Sóng Đẩy Hàng Trước',
      shortDesc:
        'Quẫy đuôi tạo sóng đẩy lùi hàng trước địch, gây 220/330/600 sát thương phép và làm chậm 40% trong 2 giây; bản thân nhận khiên 300/450/800.',
      color: '#29b28a',
      values: [220, 330, 600],
      tag: 'Tank quẫy',
    },
    lore: 'Tank quẫy sóng đẩy lùi cả hàng trước địch.',
  },
  {
    id: 'ho_tinh',
    name: 'Hồ Tinh',
    cost: 3,
    traits: ['yeu_quai', 'thuat_si'],
    roleLabel: 'Pháp sư mê hoặc',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#d983e8',
    portrait: 'assets/toon/ho_tinh.jpg',
    stats: {
      hp: 740.0,
      ad: 60.0,
      ap: 100.0,
      armor: 29.0,
      mr: 34.0,
      as: 0.71,
      range: 3.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Mê Hoặc Cửu Vĩ',
      shortDesc:
        'Mê hoặc một kẻ địch khiến nó quay sang đánh đồng đội của chính nó trong 1.5/2/2.5 giây, đồng thời gây 250/375/700 sát thương phép.',
      color: '#d983e8',
      values: [250, 375, 700],
      tag: 'Pháp sư',
    },
    lore: 'Mê hoặc khiến địch tự đánh đồng đội của nó.',
  },
  {
    id: 'mau_thoai',
    name: 'Mẫu Thoải',
    cost: 3,
    traits: ['tu_phu', 'thuat_si'],
    roleLabel: 'Pháp sư sóng nước',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#95f7fa',
    portrait: 'assets/toon/mau_thoai.jpg',
    stats: {
      hp: 765.0,
      ad: 61.0,
      ap: 100.0,
      armor: 29.0,
      mr: 34.0,
      as: 0.71,
      range: 3.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Cổng Sóng Cứu Nạn',
      shortDesc:
        'Mở cổng sóng dịch chuyển đồng minh thấp máu nhất về vị trí an toàn phía sau, hồi máu nhẹ 150/225/400. Mana cao và hồi máu nhẹ để không chồng vai cứu nạn với Cá Ông.',
      color: '#95f7fa',
      values: [150, 225, 400],
      tag: 'Pháp sư',
    },
    lore: 'Chỉ dịch chuyển thoát hiểm, hồi máu rất nhẹ — cứu vị trí, không cứu máu.',
  },
  {
    id: 'ca_ong',
    name: 'Cá Ông',
    cost: 4,
    traits: ['son_thuy', 'ho_ve'],
    roleLabel: 'Tank hộ mệnh biển',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#76cdfe',
    portrait: 'assets/toon/ca_ong.jpg',
    stats: {
      hp: 1250.0,
      ad: 83.0,
      ap: 100.0,
      armor: 51.0,
      mr: 51.0,
      as: 0.63,
      range: 1.0,
      maxMana: 90.0,
      startMana: 30,
    },
    skill: {
      name: 'Nghinh Ông Cứu Nạn',
      shortDesc:
        'Lướt tới cứu đồng minh thấp máu nhất: tạo khiên sóng 500/800/1400 cho họ và đẩy lùi kẻ địch xung quanh. Cá Ông không gây sát thương — chỉ cứu người.',
      color: '#76cdfe',
      values: [500, 800, 1400],
      tag: 'Tank hộ',
    },
    lore: 'Chỉ khiên cứu nạn, không gây sát thương — người cứu hộ thuần túy của đội.',
  },
  {
    id: 'thanh_giong',
    name: 'Thánh Gióng',
    cost: 4,
    traits: ['tu_bat_tu', 'ky_si'],
    roleLabel: 'Carry vật lý lao tuyến sau',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#ff5522',
    portrait: 'assets/toon/thanh_giong.jpg',
    stats: {
      hp: 1195.0,
      ad: 96.0,
      ap: 100.0,
      armor: 41.0,
      mr: 36.0,
      as: 0.83,
      range: 1.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Ngựa Sắt Phun Lửa',
      shortDesc:
        'Cưỡi ngựa sắt lao vào tuyến sau địch, để lại vệt lửa gây 400/650/1200 sát thương phép và vung tre ngà hất tung kẻ địch cuối đường. Có thể nhảy qua núi của Sơn Tinh.',
      color: '#ff5522',
      values: [400, 650, 1200],
      tag: 'Carry vật',
    },
    lore: 'Lao tuyến sau phá hàng sau, nhảy qua được núi Sơn Tinh.',
  },
  {
    id: 'mau_thuong_ngan',
    name: 'Mẫu Thượng Ngàn',
    cost: 4,
    traits: ['tu_phu', 'dau_si'],
    roleLabel: 'Đấu sĩ vật lý núi rừng',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#6cce71',
    portrait: 'assets/toon/mau_thuong_ngan.jpg',
    stats: {
      hp: 1280.0,
      ad: 95.0,
      ap: 100.0,
      armor: 38.0,
      mr: 38.0,
      as: 0.73,
      range: 1.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Rừng Núi Nổi Giận',
      shortDesc:
        'Gọi thú rừng và dây leo quất vào hàng địch gây 400/650/1200 sát thương vật lý. Càng đứng lâu trong vùng rừng của mình, Mẫu Thượng Ngàn càng cứng cáp: tăng giáp và kháng phép theo thời gian.',
      color: '#6cce71',
      values: [400, 650, 1200],
      tag: 'Đấu sĩ',
    },
    lore: 'Đấu sĩ vật lý núi rừng, càng đứng trong vùng rừng càng cứng.',
  },
  {
    id: 'long_vuong',
    name: 'Long Vương',
    cost: 4,
    traits: ['thuy_cung', 'thuat_si'],
    roleLabel: 'Chỉ huy phép Thủy Cung',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#439eff',
    portrait: 'assets/toon/long_vuong.jpg',
    stats: {
      hp: 965.0,
      ad: 78.0,
      ap: 100.0,
      armor: 31.0,
      mr: 36.0,
      as: 0.73,
      range: 3.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Cột Nước Thủy Triều',
      shortDesc:
        'Dựng cột nước và thủy triều dưới chân đội địch trong 5 giây: kẻ địch trong vùng nhận sát thương phép mỗi giây theo phần máu đã mất, càng yếu máu càng đau.',
      color: '#439eff',
      values: [65, 100, 190],
      tag: 'Chỉ huy',
    },
    lore: 'Cột nước gây sát thương theo phần máu đã mất, kết liễu đội yếu máu.',
  },
  {
    id: 'chan_tinh',
    name: 'Chằn Tinh',
    cost: 4,
    traits: ['yeu_quai', 'dau_si'],
    roleLabel: 'Carry đấu sĩ đổi máu',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#99b843',
    portrait: 'assets/toon/chan_tinh.jpg',
    stats: {
      hp: 1180.0,
      ad: 91.0,
      ap: 100.0,
      armor: 38.0,
      mr: 38.0,
      as: 0.73,
      range: 1.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Chằn Tinh Cuồng Nộ',
      shortDesc:
        'Vung chùy đá quét vòng tròn gây 400/650/1200 sát thương vật lý. Khi dưới 50% máu, Chằn Tinh tăng giáp, hút máu và tốc độ đánh — càng bị đánh càng hung.',
      color: '#99b843',
      values: [400, 650, 1200],
      tag: 'Carry đấu',
    },
    lore: 'Carry đổi máu, càng thấp máu càng hung và hút máu mạnh.',
  },
  {
    id: 'son_tinh',
    name: 'Sơn Tinh',
    cost: 5,
    traits: ['son_thuy', 'tu_bat_tu', 'ho_ve'],
    roleLabel: 'Khống chế dựng núi',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#98dc71',
    portrait: 'assets/toon/son_tinh.jpg',
    stats: {
      hp: 1525.0,
      ad: 104.0,
      ap: 100.0,
      armor: 53.0,
      mr: 53.0,
      as: 0.65,
      range: 1.0,
      maxMana: 90.0,
      startMana: 30,
    },
    skill: {
      name: 'Dựng Núi Chắn Sân',
      shortDesc:
        'Dựng một ngọn núi chắn giữa sân trong 6 giây, chia cắt đội hình địch và chặn đường lao của Kỵ Sĩ/Thích Khách (Thánh Gióng nhảy qua được). Đồng minh sau núi nhận khiên đá. Mặc định đội chọn hướng Sơn hoặc Thủy, không lấy cả hai tối đa.',
      color: '#98dc71',
      values: [320, 500, 900],
      tag: 'Khống chế',
    },
    lore: 'Dựng núi chia cắt sân, chặn đường lao của địch.',
  },
  {
    id: 'thuy_tinh',
    name: 'Thủy Tinh',
    cost: 5,
    traits: ['son_thuy', 'thuat_si'],
    roleLabel: 'Khống chế dâng nước',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#3cb7ef',
    portrait: 'assets/toon/thuy_tinh.jpg',
    stats: {
      hp: 1265.0,
      ad: 100.0,
      ap: 100.0,
      armor: 33.0,
      mr: 38.0,
      as: 0.75,
      range: 3.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Dâng Nước Phá Thế',
      shortDesc:
        'Dâng nước ngập sân 5 giây: đẩy hàng trước địch lùi lại, bào mòn khiên của chúng mỗi giây và gây 200/320/600 sát thương phép mỗi giây cho kẻ địch trong vùng nước. Mặc định đội chọn hướng Thủy hoặc Sơn.',
      color: '#3cb7ef',
      values: [200, 320, 600],
      tag: 'Khống chế',
    },
    lore: 'Dâng nước phá thế, bào mòn khiên và đẩy hàng trước địch.',
  },
  {
    id: 'mau_thuong_thien',
    name: 'Mẫu Thượng Thiên',
    cost: 5,
    traits: ['tu_phu', 'tro_chien'],
    roleLabel: 'Hỗ trợ thiên giới',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#f7cf75',
    portrait: 'assets/toon/mau_thuong_thien.jpg',
    stats: {
      hp: 1230.0,
      ad: 95.0,
      ap: 100.0,
      armor: 36.0,
      mr: 40.0,
      as: 0.8,
      range: 3.0,
      maxMana: 70.0,
      startMana: 23,
    },
    skill: {
      name: 'Hào Quang Thiên Giới',
      shortDesc:
        'Tỏa hào quang thiên giới: toàn đội +30/45/70% tốc độ đánh và kháng khống chế ngắn trong 5 giây, buff không cộng dồn với Âu Cơ. Buff riêng cho Thánh Gióng biến chàng thành carry vật lý cuối trận.',
      color: '#f7cf75',
      values: [30, 45, 70],
      tag: 'Hỗ trợ',
    },
    lore: 'Hào quang trời buff cả đội, biến Thánh Gióng thành carry cuối trận.',
  },
  {
    id: 'lieu_hanh',
    name: 'Liễu Hạnh',
    cost: 5,
    traits: ['tu_bat_tu', 'tu_phu', 'thuat_si'],
    roleLabel: 'Pháp sư hoa và sấm',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#ed81c8',
    portrait: 'assets/toon/lieu_hanh.jpg',
    stats: {
      hp: 1215.0,
      ad: 98.0,
      ap: 100.0,
      armor: 33.0,
      mr: 38.0,
      as: 0.75,
      range: 3.0,
      maxMana: 80.0,
      startMana: 27,
    },
    skill: {
      name: 'Hoa Sấm Giáng Trần',
      shortDesc:
        'Gọi hoa và sấm xuống vùng địch đông nhất gây 650/1050/2000 sát thương phép, đồng thời hồi máu cho đồng minh trong vùng. Thể hiện trang trọng theo tín ngưỡng thờ Mẫu.',
      color: '#ed81c8',
      values: [650, 1050, 2000],
      tag: 'Pháp sư',
    },
    lore: 'Hoa sấm diện rộng kèm hồi máu, cầu nối Tứ Phủ và Tứ Bất Tử.',
  },
  ...EXPANSION,
];
const monsters: HeroDef[] = [
  {
    id: 'dai_bang',
    name: 'Đại Bàng',
    cost: 1,
    traits: [],
    roleLabel: 'Ác điểu',
    origin: 'Thần thoại & tín ngưỡng',
    accentColor: '#408dcb',
    portrait: 'assets/heroes/dai_bang.svg',
    stats: {
      hp: 440.0,
      ad: 57.0,
      ap: 100.0,
      armor: 25.0,
      mr: 25.0,
      as: 0.87,
      range: 1.0,
      maxMana: 75.0,
      startMana: 25,
    },
    skill: {
      name: 'Vuốt thép',
      tag: 'Hất tung',
      values: [225, 355, 550],
      color: '#fe975e',
      shortDesc: 'Hất tung con mồi trong 0,6 giây.',
    },
    lore: 'Chim khổng lồ canh động.',
  },
];
export const HERO_MAP: Record<HeroId, HeroDef> = [...HERO_LIST, ...monsters].reduce(
  (acc, h) => {
    acc[h.id] = h;
    return acc;
  },
  {} as Record<HeroId, HeroDef>,
);

export const COST_COLORS: Record<CostTier, string> = {
  1: '#8f979a',
  2: '#3f9d6f',
  3: '#2e88bd',
  4: '#b85c38',
  5: '#e0a938',
};

export const STAR_MULTIPLIERS: Record<1 | 2 | 3, number> = {
  1: 1,
  2: 1.8,
  3: 3.24,
};

const DOC_FRONT: ReadonlySet<TraitId> = new Set(['ho_ve', 'dau_si', 'tran_trach']);
const DOC_BACK: ReadonlySet<TraitId> = new Set(['tro_chien', 'thuat_si', 'cung_thu', 'thuy_cung']);

/**
 * Xác định dạng nguyên vẹn của Độc Cước (Sơn Trụ Bờ / Thủy Lướt Bè) dựa trên đội hình
 * đồng minh khác hiện có trên bàn: nhiều chống chịu hoặc cân bằng -> 'son', nhiều tuyến sau/hỗ trợ -> 'thuy'.
 */
export function docCuocForm(teamHeroIds: HeroId[]): 'son' | 'thuy' {
  let front = 0;
  let back = 0;
  for (const id of teamHeroIds) {
    if (id === 'doc_cuoc') continue;
    const def = HERO_MAP[id];
    if (!def) continue;
    for (const t of def.traits) {
      if (DOC_FRONT.has(t)) front++;
      if (DOC_BACK.has(t)) back++;
    }
  }
  return back > front ? 'thuy' : 'son';
}
