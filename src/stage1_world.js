// 4 Books × 4 Stages = 16-Stage Campaign covering Water (Thủy), Earth (Thổ), Fire (Hỏa), and Air (Phong)
// Preserves full compatibility with window.BOOKS_META, window.STAGES_META, window.STORY_SCRIPTS, and window.Stage1World.

(function () {
  const BOOKS_META = [
    { id: 0, code: "QUYỂN 1", name: "THỦY", fullTitle: "Quyển 1: Thủy (Water)", elIdx: 1, color: "#38bdf8", accent: "#0284c7" },
    { id: 1, code: "QUYỂN 2", name: "THỔ", fullTitle: "Quyển 2: Thổ (Earth)", elIdx: 2, color: "#a3e635", accent: "#65a30d" },
    { id: 2, code: "QUYỂN 3", name: "HỎA", fullTitle: "Quyển 3: Hỏa (Fire)", elIdx: 3, color: "#fb923c", accent: "#dc2626" },
    { id: 3, code: "QUYỂN 4", name: "PHONG", fullTitle: "Quyển 4: Phong (Air)", elIdx: 0, color: "#7dd3fc", accent: "#0ea5e9" },
  ];

  const STAGES_META = [
    // --- BOOK 1: THỦY (WATER) ---
    {
      id: 0, bookId: 0, code: "1-1", title: "Tảng Băng Trăm Năm", subtitle: "Làng Băng → Boong Tàu Zuko",
      bossName: "Hoàng Tử Zuko", bossKind: "zuko_boss", bossPortrait: "zuko", bossHp: 780,
      bgKey: "s1_village", bgEndKey: "s1_ship", groundStyle: "snow", endGroundStyle: "ship", width: 5600,
      introKey: "s1_intro", bossIntroKey: "s1_boss_intro", victoryKey: "s1_victory",
    },
    {
      id: 1, bookId: 0, code: "1-2", title: "Khí Tự Phương Nam", subtitle: "Bình Minh Trên Đền Cổ",
      bossName: "Đô Đốc Zhao", bossKind: "zhao_boss", bossPortrait: "zhao", bossHp: 900,
      bgKey: "s2_air_temple", groundStyle: "stone", width: 5200,
      introKey: "s2_intro", bossIntroKey: "s2_boss_intro", victoryKey: "s2_victory",
    },
    {
      id: 2, bookId: 0, code: "1-3", title: "Linh Hồn Xanh", subtitle: "Đào Thoát Pháo Đài Đêm",
      bossName: "Đô Đốc Zhao", bossKind: "zhao_boss", bossPortrait: "zhao", bossHp: 980,
      bgKey: "s1_3_fortress", groundStyle: "ship", width: 5200,
      introKey: "s1_3_intro", bossIntroKey: "s1_3_boss_intro", victoryKey: "s1_3_victory",
    },
    {
      id: 3, bookId: 0, code: "1-4", title: "Đại Chiến Bắc Thủy Tộc", subtitle: "Trăng Đỏ — Đô Đốc Zhao & Koizilla",
      bossName: "Đô Đốc Zhao", bossKind: "zhao_boss", bossPortrait: "zhao", bossHp: 1260,
      bgKey: "s4_north_pole", groundStyle: "ice", width: 5400,
      introKey: "s4_intro", bossIntroKey: "s4_boss_intro", victoryKey: "s4_victory",
    },

    // --- BOOK 2: THỔ (EARTH) ---
    {
      id: 4, bookId: 1, code: "2-1", title: "Thành Đá Omashu", subtitle: "Thử Thách Vua Bumi",
      bossName: "Quốc Vương Bumi", bossKind: "bumi_boss", bossPortrait: "bumi", bossHp: 1080,
      bgKey: "s3_omashu", groundStyle: "jade", width: 5200,
      introKey: "s3_intro", bossIntroKey: "s3_boss_intro", victoryKey: "s3_victory",
    },
    {
      id: 5, bookId: 1, code: "2-2", title: "Nữ Tặc Mù", subtitle: "Võ Đài Ngầm Earth Rumble",
      bossName: "The Boulder", bossKind: "the_boulder_boss", bossPortrait: "the_boulder", bossHp: 1140,
      bgKey: "s2_2_rumble", groundStyle: "jade", width: 4800,
      introKey: "s2_2_intro", bossIntroKey: "s2_2_boss_intro", victoryKey: "s2_2_victory",
    },
    {
      id: 6, bookId: 1, code: "2-3", title: "Thư Viện Sa Mạc", subtitle: "Sa Mạc Si Wong Cổ Đại",
      bossName: "Wan Shi Tong", bossKind: "wan_shi_tong_boss", bossPortrait: "wan_shi_tong", bossHp: 1240,
      bgKey: "s2_3_library", groundStyle: "desert", width: 5200,
      introKey: "s2_3_intro", bossIntroKey: "s2_3_boss_intro", victoryKey: "s2_3_victory",
    },
    {
      id: 7, bookId: 1, code: "2-4", title: "Hầm Pha Lê Ba Sing Se", subtitle: "Mũi Khoan → Hầm Pha Lê",
      bossName: "Long Feng", bossKind: "long_feng_boss", bossPortrait: "long_feng", bossHp: 1280,
      bgKey: "s2_4_drill", bgEndKey: "s2_4_catacombs", groundStyle: "boiling", endGroundStyle: "crystal", width: 5400,
      introKey: "s2_4_intro", bossIntroKey: "s2_4_boss_intro", victoryKey: "s2_4_victory",
    },

    // --- BOOK 3: HỎA (FIRE) ---
    {
      id: 8, bookId: 2, code: "3-1", title: "Ngày Mặt Trời Đen", subtitle: "Đột Kích Nhật Thực",
      bossName: "Công Chúa Azula", bossKind: "azula_boss", bossPortrait: "azula", bossHp: 1360,
      bgKey: "s3_1_black_sun", groundStyle: "ship", width: 5200,
      introKey: "s3_1_intro", bossIntroKey: "s3_1_boss_intro", victoryKey: "s3_1_victory",
    },
    {
      id: 9, bookId: 2, code: "3-2", title: "Nhà Tù Đá Sôi", subtitle: "Quản Ngục Thiết Giáp & Cáp Treo",
      bossName: "Quản Ngục", bossKind: "warden_boss", bossPortrait: "warden", bossHp: 1320,
      bgKey: "s3_2_boiling_rock", groundStyle: "boiling", width: 5200,
      introKey: "s3_2_intro", bossIntroKey: "s3_2_boss_intro", victoryKey: "s3_2_victory",
    },
    {
      id: 10, bookId: 2, code: "3-3", title: "Chiến Binh Mặt Trời", subtitle: "Thử Thách Song Long Ran & Shaw",
      bossName: "Ran & Shaw", bossKind: "ran_shaw_dragon_boss", bossPortrait: "ran_shaw", bossHp: 1440,
      bgKey: "s3_3_sun_warriors", groundStyle: "stone", width: 5200,
      introKey: "s3_3_intro", bossIntroKey: "s3_3_boss_intro", victoryKey: "s3_3_victory",
    },
    {
      id: 11, bookId: 2, code: "3-4", title: "Sao Chổi Sozin", subtitle: "Tử Chiến Phoenix King Ozai",
      bossName: "Hỏa Vương Ozai", bossKind: "ozai_boss", bossPortrait: "ozai", bossHp: 1600,
      bgKey: "s3_4_wulong", groundStyle: "ship", width: 5600,
      introKey: "s3_4_intro", bossIntroKey: "s3_4_boss_intro", victoryKey: "s3_4_victory",
    },

    // --- BOOK 4: PHONG (AIR) ---
    {
      id: 12, bookId: 3, code: "4-1", title: "Đêm Đỏ Khí Tự", subtitle: "Hồi Ức Sư Phụ Gyatso",
      bossName: "Sư Phụ Gyatso", bossKind: "gyatso_boss", bossPortrait: "gyatso", bossHp: 1380,
      bgKey: "s3_4_wulong", groundStyle: "stone", width: 5200,
      introKey: "s4_1_intro", bossIntroKey: "s4_1_boss_intro", victoryKey: "s4_1_victory",
    },
    {
      id: 13, bookId: 3, code: "4-2", title: "Tây Khí Tự Lộn Ngược", subtitle: "Sát Thủ Hỏa Nhãn Nổ",
      bossName: "Combustion Man", bossKind: "combustion_man_boss", bossPortrait: "combustion_man", bossHp: 1420,
      bgKey: "s4_2_western_temple", groundStyle: "air_west", width: 5200,
      introKey: "s4_2_intro", bossIntroKey: "s4_2_boss_intro", victoryKey: "s4_2_victory",
    },
    {
      id: 14, bookId: 3, code: "4-3", title: "Bắc & Đông Khí Tự", subtitle: "Thử Thách 7 Luân Xa",
      bossName: "Hoàng Tử Zuko", bossKind: "zuko_boss", bossPortrait: "zuko", bossHp: 1460,
      bgKey: "s4_4_spirit_world", groundStyle: "air_west", width: 5200,
      introKey: "s4_3_intro", bossIntroKey: "s4_3_boss_intro", victoryKey: "s4_3_victory",
    },
    {
      id: 15, bookId: 3, code: "4-4", title: "Di Sản Avatar Yangchen", subtitle: "Bốn Đền Khí Hội Tụ",
      bossName: "Avatar Yangchen", bossKind: "yangchen_boss", bossPortrait: "yangchen", bossHp: 1720,
      bgKey: "s4_4_spirit_world", groundStyle: "crystal", width: 5600,
      introKey: "s4_4_intro", bossIntroKey: "s4_4_boss_intro", victoryKey: "s4_4_victory",
    },

    // === 12 ĐẠI CẢNH MỞ RỘNG (MỞ RỘNG TỪ 16 → 28 MÀN!) ===
    // --- BỔ SUNG QUYỂN 1: THỦY ---
    {
      id: 16, bookId: 0, code: "1-2B", title: "Đảo Kyoshi & Unagi", subtitle: "Chiến Binh Kyoshi",
      bossName: "Thủy Quái Unagi", bossKind: "unagi_boss", bossPortrait: "suki", bossHp: 980,
      bgKey: "s1_kyoshi", groundStyle: "stone", width: 5200,
      introKey: "s_kyoshi_intro", bossIntroKey: "s_kyoshi_boss", victoryKey: "s_kyoshi_vic",
    },
    {
      id: 17, bookId: 0, code: "1-2C", title: "Đền Lửa Avatar Roku", subtitle: "Đảo Bán Nguyệt",
      bossName: "Đô Đốc Zhao", bossKind: "zhao_boss", bossPortrait: "zhao", bossHp: 1020,
      bgKey: "s1_roku_temple", groundStyle: "boiling", width: 5200,
      introKey: "s_roku_intro", bossIntroKey: "s_roku_boss", victoryKey: "s_roku_vic",
    },
    {
      id: 18, bookId: 0, code: "1-2D", title: "Rừng Jet & Tự Do", subtitle: "Song Kiếm Trên Ngọn Cây",
      bossName: "Jet", bossKind: "jet_boss", bossPortrait: "jet", bossHp: 1020,
      bgKey: "s1_jet_forest", groundStyle: "jade", width: 5200,
      introKey: "s_jet_intro", bossIntroKey: "s_jet_boss", victoryKey: "s_jet_vic",
    },
    {
      id: 19, bookId: 0, code: "1-3B", title: "Bắc Khí Tự Pháo Đài", subtitle: "Khinh Khí Cầu Chặn Xe Tăng",
      bossName: "Hoàng Tử Zuko", bossKind: "zuko_boss", bossPortrait: "zuko", bossHp: 1060,
      bgKey: "s1_north_air", groundStyle: "air_west", width: 5200,
      introKey: "s_nair_intro", bossIntroKey: "s_nair_boss", victoryKey: "s_nair_vic",
    },
    // --- BỔ SUNG QUYỂN 2: THỔ ---
    {
      id: 20, bookId: 1, code: "2-1B", title: "Đầm Lầy Sương Mù", subtitle: "Quái Vật Dây Leo Huu",
      bossName: "Huu (Đầm Lầy)", bossKind: "huu_swamp_boss", bossPortrait: "huu", bossHp: 1180,
      bgKey: "s2_swamp", groundStyle: "jade", width: 5200,
      introKey: "s_swamp_intro", bossIntroKey: "s_swamp_boss", victoryKey: "s_swamp_vic",
    },
    {
      id: 21, bookId: 1, code: "2-3B", title: "Đèo Mãng Xà", subtitle: "Rắn Biển Khổng Lồ",
      bossName: "Rắn Biển Mãng Xà", bossKind: "sea_serpent_boss", bossPortrait: "katara", bossHp: 1220,
      bgKey: "s2_serpent", groundStyle: "ice", width: 5200,
      introKey: "s_serpent_intro", bossIntroKey: "s_serpent_boss", victoryKey: "s_serpent_vic",
    },
    {
      id: 22, bookId: 1, code: "2-3C", title: "Hồ Ngầm Laogai", subtitle: "Giải Cứu Appa",
      bossName: "Long Feng", bossKind: "long_feng_boss", bossPortrait: "long_feng", bossHp: 1260,
      bgKey: "s2_laogai", groundStyle: "crystal", width: 5200,
      introKey: "s_laogai_intro", bossIntroKey: "s_laogai_boss", victoryKey: "s_laogai_vic",
    },
    // --- BỔ SUNG QUYỂN 3: HỎA ---
    {
      id: 23, bookId: 2, code: "3-0A", title: "Nữ Thần Vẽ Mặt", subtitle: "Painted Lady Sông Ô Nhiễm",
      bossName: "Đô Đốc Zhao", bossKind: "zhao_boss", bossPortrait: "zhao", bossHp: 1240,
      bgKey: "s3_painted_lady", groundStyle: "boiling", width: 5200,
      introKey: "s_plady_intro", bossIntroKey: "s_plady_boss", victoryKey: "s_plady_vic",
    },
    {
      id: 24, bookId: 2, code: "3-0B", title: "Phủ Kiếm Sư Piandao", subtitle: "Kiếm Thiên Thạch Sokka",
      bossName: "Kiếm Sư Piandao", bossKind: "piandao_boss", bossPortrait: "piandao", bossHp: 1340,
      bgKey: "s3_piandao", groundStyle: "stone", width: 5200,
      introKey: "s_piandao_intro", bossIntroKey: "s_piandao_boss", victoryKey: "s_piandao_vic",
    },
    {
      id: 25, bookId: 2, code: "3-0C", title: "Rừng Trăng Tròn Hama", subtitle: "Huyết Thuật (Puppetmaster)",
      bossName: "Hama", bossKind: "hama_boss", bossPortrait: "hama", bossHp: 1360,
      bgKey: "s3_hama", groundStyle: "desert", width: 5200,
      introKey: "s_hama_intro", bossIntroKey: "s_hama_boss", victoryKey: "s_hama_vic",
    },
    {
      id: 26, bookId: 2, code: "3-4A", title: "Hội Bạch Liên Ba Sing Se", subtitle: "Bác Iroh Phá Tường Thành",
      bossName: "Bác Iroh (Giao Hữu)", bossKind: "iroh_combat_boss", bossPortrait: "iroh", bossHp: 1520,
      bgKey: "s3_white_lotus", groundStyle: "crystal", width: 5400,
      introKey: "s_lotus_intro", bossIntroKey: "s_lotus_boss", victoryKey: "s_lotus_vic",
    },
    {
      id: 27, bookId: 2, code: "3-4B", title: "Agni Kai Cuối Cùng", subtitle: "Zuko & Katara vs Azula",
      bossName: "Công Chúa Azula", bossKind: "azula_boss", bossPortrait: "azula", bossHp: 1580,
      bgKey: "s3_agni_kai", groundStyle: "boiling", width: 5400,
      introKey: "s_agnikai_intro", bossIntroKey: "s_agnikai_boss", victoryKey: "s_agnikai_vic",
    },
    // === 4 ĐẠI CHIẾN MỞ RỘNG (28 → 32 MÀN CHƠI!) ===
    {
      id: 28, bookId: 0, code: "1-3C", title: "Giàn Khoan Ngục Than", subtitle: "Khởi Nghĩa Thổ Thuật Sư",
      bossName: "Quản Ngục", bossKind: "warden_boss", bossPortrait: "warden", bossHp: 1040,
      bgKey: "s1_coal_rig", groundStyle: "boiling", width: 5200,
      introKey: "s_coal_intro", bossIntroKey: "s_coal_boss", victoryKey: "s_coal_vic",
    },
    {
      id: 29, bookId: 0, code: "1-4A", title: "Võ Đài Sư Phụ Pakku", subtitle: "Thử Thách Bắc Thủy Tộc",
      bossName: "Sư Phụ Pakku", bossKind: "pakku_boss", bossPortrait: "pakku", bossHp: 1120,
      bgKey: "s4_north_pole", groundStyle: "ice", width: 5200,
      introKey: "s_pakku_intro", bossIntroKey: "s_pakku_boss", victoryKey: "s_pakku_vic",
    },
    {
      id: 30, bookId: 0, code: "1-4B", title: "Hang Cổ Thụ Koh", subtitle: "Kẻ Trộm Mặt Linh Giới",
      bossName: "Koh (Kẻ Trộm Mặt)", bossKind: "koh_boss", bossPortrait: "koh", bossHp: 1180,
      bgKey: "s1_koh_cave", groundStyle: "crystal", width: 5200,
      introKey: "s_koh_intro", bossIntroKey: "s_koh_boss", victoryKey: "s_koh_vic",
    },
    {
      id: 31, bookId: 2, code: "3-4C", title: "Hải Chiến Khinh Khí Cầu", subtitle: "Phá Hạm Đội Sao Chổi Sozin",
      bossName: "Hỏa Vương Ozai", bossKind: "ozai_boss", bossPortrait: "ozai", bossHp: 1620,
      bgKey: "s3_airship_fleet", groundStyle: "ship", width: 5600,
      introKey: "s_airship_intro", bossIntroKey: "s_airship_boss", victoryKey: "s_airship_vic",
    },
  ];

  const STORY_SCRIPTS = {
    // === QUYỂN 1: THỦY ===
    s1_intro: [
      { speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Aang! Cậu tỉnh dậy từ tảng băng trăm năm rồi! Cột sáng khổng lồ vừa gọi tàu chiến Hỏa Quốc thẳng tới ngôi làng của chúng ta!" },
      { speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Nghe đây: nhấn [Q] gọi Katara trị thủy, [E] gọi mình phóng Boomerang, và [F] gọi Toph giáng địa chấn phá khiên sắt!" },
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Mình đã chạy trốn một trăm năm trước... lần này mình sẽ không lùi bước nữa! Bảo vệ Nam Thủy Tộc thôi!" },
    ],
    s1_boss_intro: [
      { speaker: "Hoàng Tử Zuko", portrait: "zuko", title: "Hoàng Tử Lưu Đày", text: "Một trăm năm tìm kiếm — và Thế Thần Avatar lại chỉ là một cậu bé mười hai tuổi?! Giao nộp ngay để ta lấy lại danh dự!" },
      { speaker: "Iroh", portrait: "iroh", title: "Chú của Zuko", text: "Bình tĩnh nào cháu trai... Hãy nhớ tách trà hoa nhài đang nguội trên boong tàu đấy!" },
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Tôi không muốn làm hại ai đâu, nhưng nếu anh tấn công ngôi làng này, tôi sẽ dùng Tứ Đại Nguyên Tố đẩy lùi các anh!" },
    ],
    s1_victory: [
      { speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Đỉnh quá Aang! Con tàu thép của Zuko đã phải rút lui khỏi bờ băng rồi!" },
      { speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Nhưng chiến tranh chỉ mới bắt đầu thôi... Chúng ta cùng Appa bay tới Khí Tự Phương Nam để tìm câu trả lời nhé." },
    ],
    s2_intro: [
      { speaker: "Aang", portrait: "aang", title: "Khí Tự Phương Nam", text: "Mọi thứ thật im lặng... Ngôi đền nơi mình lớn lên cùng Sư phụ Gyatso giờ không còn một bóng người..." },
      { speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Aang, đừng để cơn giận nuốt chửng cậu. Nhìn kìa — quân của Đô Đốc Zhao đang tiến lên sân đá!" },
      { speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Cẩn thận bọn lính khiên sắt và tường lửa tầm xa của Zhao! Đẩy chúng khỏi ngôi đền cổ này!" },
    ],
    s2_boss_intro: [
      { speaker: "Đô Đốc Zhao", portrait: "zhao", title: "Đô Đốc Hỏa Quốc", text: "Thật buồn cười! Tên hoàng tử lưu đày Zuko để xổng ngươi, nhưng ta sẽ không mắc sai lầm đó! Nơi này sẽ thành tro bụi!" },
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Ông không được phép xúc phạm ngôi nhà của Khí Tộc và ký ức về Sư phụ Gyatso!" },
    ],
    s2_victory: [
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Linh hồn Avatar Roku đã cảnh báo: Sao Chổi Sozin sẽ quay lại vào cuối mùa hè này... Mình phải học đủ cả 4 nguyên tố!" },
      { speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Đúng lúc lắm! Phía trước là pháo đài của Zhao — chuẩn bị đối đầu đêm mưa nhé!" },
    ],
    s1_3_intro: [
      { speaker: "Aang", portrait: "aang", title: "Pháo Đài Hỏa Quốc", text: "Mình bị Zhao bắt giữ trong đêm mưa... nhưng khoan! Một kiếm sĩ đeo mặt nạ Xanh vừa mở khóa xích sắt cứu mình!" },
      { speaker: "Linh Hồn Xanh", portrait: "blue_spirit", title: "Kiếm Sĩ Bí Ẩn", text: "... *(Lặng lẽ gật đầu, rút song kiếm dao mở đường giữa làn tên lửa dưới màn mưa đêm.)*" },
      { speaker: "Iroh", portrait: "iroh", title: "Trà Đạo & Minh Triết", text: "Đôi khi, ánh sáng lòng trắc ẩn lại ẩn sau chiếc mặt nạ của người cháu ít ngờ tới nhất..." },
    ],
    s1_3_boss_intro: [
      { speaker: "Đô Đốc Zhao", portrait: "zhao", title: "Đô Đốc Hỏa Quốc", text: "Đóng chặt cổng pháo đài! Bắn tên lửa chặn tên mặt nạ Xanh và bắt sống Thế Thần cho ta!" },
      { speaker: "Linh Hồn Xanh", portrait: "blue_spirit", title: "Kiếm Sĩ Bí Ẩn", text: "... *(Giơ song kiếm chắn trước mặt Aang, sẵn sàng phá vòng vây!)*" },
    ],
    s1_3_victory: [
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Mình đã tự hỏi... nếu ngày trước không có chiến tranh, liệu mình và người đeo mặt nạ ấy có thể làm bạn không?" },
      { speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Cậu về an toàn là tốt rồi Aang! Nhanh lên — hạm đội Hỏa Quốc đang hướng thẳng tới Bắc Thủy Tộc!" },
    ],
    s4_intro: [
      { speaker: "Katara", portrait: "katara", title: "Đại Chiến Bắc Thủy Tộc", text: "Bầu trời nhuộm đỏ rồi! Trăng Đỏ đang lên — nếu Tinh Linh Mặt Trăng Tui gặp nguy hiểm, toàn bộ Thủy Thuật sẽ biến mất!" },
      { speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Bọn chúng không chỉ có hạm đội — Công Chúa Azula cũng vừa xuất hiện với ngọn lửa xanh kỳ lạ!" },
      { speaker: "Aang", portrait: "aang_avatar", title: "Trạng Thái Avatar", text: "Linh lực từ Ao Linh Hồn đang hòa quyện với mình! Bảo vệ Bắc Thủy Tộc tới cùng!" },
    ],
    s4_boss_intro: [
      { speaker: "Đô Đốc Zhao", portrait: "zhao", title: "Kẻ Đồ Sát Mặt Trăng", text: "Một khi Tinh Linh Mặt Trăng Tui biến mất, toàn bộ Thủy Thuật Tộc sẽ quỳ gối trước hạm đội Hỏa Quốc!" },
      { speaker: "Aang", portrait: "aang_avatar", title: "Hợp Nhất Tinh Linh Biển La", text: "Ngươi không được phép phá vỡ cân bằng của thế giới — hãy đón nhận cơn thịnh nộ của Đại Dương!" },
    ],
    s4_victory: [
      { speaker: "Katara", portrait: "katara", title: "Bắc Thủy Tộc Vững Vàng", text: "Mặt trăng lại tỏa sáng dịu dàng rồi! Tinh linh biển La đã đẩy lui toàn bộ hạm đội xâm lược!" },
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Mình đã làm chủ Thủy thuật! Điểm đến tiếp theo: Quyển 2 — Thổ Quốc để tìm sư phụ dạy Thổ thuật!" },
    ],

    // === QUYỂN 2: THỔ ===
    s3_intro: [
      { speaker: "Aang", portrait: "aang", title: "Thành Đá Omashu", text: "Máng trượt thư ở Omashu vẫn vui như một trăm năm trước! Nhưng khoan — lính Hỏa Quốc và binh đoàn đá đang chờ sẵn!" },
      { speaker: "Toph", portrait: "toph", title: "Đại Sư Thổ Thuật", text: "Đừng coi thường mặt đất dưới chân! Nhấn [F] gọi mình giáng địa chấn phá nát khiên sắt nhé!" },
    ],
    s3_boss_intro: [
      { speaker: "Quốc Vương Bumi", portrait: "bumi", title: "Quốc Vương Omashu", text: "Ha ha ha! Nhớ ta không cậu bạn cũ?! Muốn học Thổ thuật, trước hết hãy học bí kíp CHỜ ĐỢI VÀ LẮNG NGHE của ta!" },
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Bumi?! Đúng là cách dạy kỳ quặc nhất thế giới — nhưng mình sẵn sàng nhận thử thách!" },
    ],
    s3_victory: [
      { speaker: "Quốc Vương Bumi", portrait: "bumi", title: "Quốc Vương Omashu", text: "Xuất sắc lắm Aang! Ta không phải người dạy cháu Thổ thuật — hãy đi tìm một người lắng nghe được nhịp đập của đất đá!" },
    ],
    s2_2_intro: [
      { speaker: "Sokka", portrait: "sokka", title: "Võ Đài Earth Rumble VI", text: "Nơi này ngầu quá! Bao nhiêu đấu sĩ Thổ thuật khổng lồ đang thi đấu dưới lòng đất!" },
      { speaker: "Toph", portrait: "toph", title: "Nữ Tặc Mù", text: "Tôi chẳng cần mắt để nhìn thấy các người đâu — chỉ cần chạm chân xuống nền đá là biết rõ từng đòn đánh!" },
    ],
    s2_2_boss_intro: [
      { speaker: "The Boulder", portrait: "the_boulder", title: "Nhà Vô Địch Earth Rumble VI", text: "THE BOULDER không còn e ngại đấu với một cậu bé trọc đầu bay lượn nữa! Chuẩn bị nếm trải cú đấm địa lôi đi!" },
      { speaker: "Toph", portrait: "toph", title: "Đại Sư Thổ Thuật", text: "Hắn chỉ giỏi khoe cơ bắp thôi Aang! Dùng gió né đòn lao tới rồi đánh vào chân trụ!" },
    ],
    s2_2_victory: [
      { speaker: "Toph", portrait: "toph", title: "Đồng Đội Mới", text: "Được rồi, đi theo các cậu còn vui hơn ngồi trong dinh thự chán ngắt! Mình sẽ dạy cậu Thổ thuật đúng nghĩa!" },
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Hoan hô! Đội Avatar đã có thêm sư phụ Thổ thuật đỉnh nhất thế giới rồi!" },
    ],
    s2_3_intro: [
      { speaker: "Sokka", portrait: "sokka", title: "Sa Mạc Si Wong", text: "Nóng quá đi mất... Nhưng nhìn kìa! Mái vòm xanh của Thư viện cổ Wan Shi Tong đang nhô lên giữa biển cát!" },
      { speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Cẩn thận bầy Ong Kền Kền trên trời và Cát thuật sư! Chúng đang nhắm vào Appa và nhóm mình!" },
    ],
    s2_3_boss_intro: [
      { speaker: "Wan Shi Tong", portrait: "wan_shi_tong", title: "Cổ Thần Thư Viện", text: "Loài người lại mang tri thức của ta đi phục vụ chiến tranh sao?! Ta sẽ chôn vùi các ngươi dưới biển cát vĩnh cửu!" },
      { speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Cầm chân ông ta đi Aang! Mình đã tìm thấy ngày Nhật Thực — Ngày Mặt Trời Đen!" },
    ],
    s2_3_victory: [
      { speaker: "Katara", portrait: "katara", title: "Bí Mật Nhật Thực", text: "Thư viện đã chìm sâu xuống cát, nhưng chúng ta nắm giữ cơ hội duy nhất đánh bại Hỏa Quốc!" },
      { speaker: "Toph", portrait: "toph", title: "Đại Sư Thổ Thuật", text: "Chúng ta nhất định sẽ tìm lại được Appa... Giờ thẳng tiến tới thủ đô Ba Sing Se thôi!" },
    ],
    s2_4_intro: [
      { speaker: "Aang", portrait: "aang", title: "Ba Sing Se", text: "Mũi Khoan khổng lồ đã bị chặn lại ngoài tường thành, nhưng bên dưới lòng đất là cả một âm mưu của lực lượng Dai Li!" },
      { speaker: "Mai", portrait: "mai", title: "Sát Thủ Phi Tiêu", text: "Chán thật đấy... Sao lũ trẻ này cứ xuất hiện phá hỏng kế hoạch của Azula hoài vậy." },
    ],
    s2_4_boss_intro: [
      { speaker: "Long Feng", portrait: "long_feng", title: "Đại Thần Dai Li", text: "Ở Ba Sing Se KHÔNG CÓ CHIẾN TRANH. Và các ngươi sẽ bị chôn vùi dưới Hầm Pha Lê này mãi mãi!" },
      { speaker: "Toph", portrait: "toph", title: "Đại Sư Thổ Thuật", text: "Mấy cái găng tay đá rẻ tiền của ông không cản nổi mình đâu!" },
    ],
    s2_4_victory: [
      { speaker: "Katara", portrait: "katara", title: "Vượt Qua Định Mệnh", text: "Long Feng đã thất bại và chúng ta đã giữ vững ánh sáng hy vọng ngay trong đêm tối nhất!" },
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Đã đến lúc tiến vào Quyển 3 — Hỏa Quốc và thực hiện kế hoạch Ngày Mặt Trời Đen!" },
    ],

    // === QUYỂN 3: HỎA ===
    s3_1_intro: [
      { speaker: "Sokka", portrait: "sokka", title: "Chỉ Huy Đột Kích Nhật Thực", text: "Mặt trời đang bị che khuất từng chút một! Mọi người tiến lên phá tuyến Xe Tăng Thiết Giáp Hỏa Quốc ngay!" },
      { speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Chúng ta chỉ có ít phút ngắn ngủi khi lửa của địch tắt hoàn toàn! Xông lên nào Aang!" },
    ],
    s3_1_boss_intro: [
      { speaker: "Công Chúa Azula", portrait: "azula", title: "Thiên Tài Lửa Xanh Hỏa Quốc", text: "Ồ, tới đúng giờ đấy chứ! Đáng tiếc là cha ta đã rời khỏi hoàng cung rồi — để xem các ngươi đuổi kịp ta không!" },
      { speaker: "Sokka", portrait: "sokka", title: "Chỉ Huy Đột Kích Nhật Thực", text: "Ả chỉ đang câu giờ cho hết Nhật Thực thôi! Tấn công toàn lực đi!" },
    ],
    s3_1_victory: [
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Hỏa thuật đã trở lại rồi! Đội lớn tuổi ở lại cản hậu, nhóm mình sẽ rút lui chuẩn bị phản công!" },
    ],
    s3_2_intro: [
      { speaker: "Suki", portrait: "suki", title: "Thủ Lĩnh Chiến Binh Kyoshi", text: "Thật vui được gặp lại các cậu! Nhà Tù Đá Sôi nằm giữa hồ dung nham — nhưng mình biết cách lên cáp treo!" },
      { speaker: "Ty Lee", portrait: "ty_lee", title: "Cao Thủ Điểm Huyệt", text: "Hihi, xin lỗi nha nhưng bọn mình không thể để các cậu trốn thoát dễ dàng thế đâu!" },
    ],
    s3_2_boss_intro: [
      { speaker: "Quản Ngục Thiết Giáp", portrait: "warden", title: "Chúa Ngục Đá Sôi", text: "Không một tù nhân nào được phép phá vỡ kỷ luật của ta — ta thà cắt đứt cáp treo xuống hồ dung nham!" },
      { speaker: "Suki", portrait: "suki", title: "Thủ Lĩnh Chiến Binh Kyoshi", text: "Giữ chặt nhé! Cáp treo đã sẵn sàng ở phía Đông rồi!" },
    ],
    s3_2_victory: [
      { speaker: "Sokka", portrait: "sokka", title: "Giải Cứu Thành Công", text: "Tất cả mọi người đều an toàn thoát khỏi Nhà Tù Đá Sôi! Kế hoạch đỉnh nhất từ trước tới nay!" },
    ],
    s3_3_intro: [
      { speaker: "Iroh", portrait: "iroh", title: "Di Tích Chiến Binh Mặt Trời", text: "Lửa không phải sự hủy diệt — lửa là năng lượng, là hơi ấm và sự sống! Hãy tìm đến điệu nhảy của Song Long!" },
      { speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Những bức tượng rồng cổ và kim tự tháp này đẹp quá... Mình cảm nhận được ngọn lửa chân chính rồi!" },
    ],
    s3_3_boss_intro: [
      { speaker: "Thần Long Ran & Shaw", portrait: "ran_shaw", title: "Song Long Nguyên Thủy", text: "*(Gầm vang rực sáng ngọn lửa cầu vồng nguyên thủy — chỉ kẻ xứng đáng mới nhận được hơi ấm của sự sống!)*" },
    ],
    s3_3_victory: [
      { speaker: "Aang", portrait: "aang_avatar", title: "Thấu Hiểu Hỏa Thuật", text: "Ngọn lửa cầu vồng rực rỡ quá! Giờ mình đã nắm trọn cả bốn nguyên tố — sẵn sàng cho Sao Chổi Sozin!" },
    ],
    s3_4_intro: [
      { speaker: "Katara", portrait: "katara", title: "Sao Chổi Sozin", text: "Bầu trời đỏ rực lửa rồi Aang! Sao Chổi đang quét qua rừng cột đá Wulong — vận mệnh của Tứ Quốc nằm trong tay cậu!" },
      { speaker: "Toph", portrait: "toph", title: "Đại Sư Thổ Thuật", text: "Đội mình sẽ lo hạm đội khinh khí cầu! Cậu cứ thẳng tiến kết thúc trận chiến với Hỏa Vương đi!" },
    ],
    s3_4_boss_intro: [
      { speaker: "Hỏa Vương Ozai", portrait: "ozai", title: "Phoenix King", text: "Dưới sức mạnh vô biên của Sao Chổi Sozin, ta là kẻ thống trị tối thượng! Thế giới cũ sẽ tan thành tro bụi dưới chân ta!" },
      { speaker: "Aang", portrait: "aang_avatar", title: "Trạng Thái Avatar", text: "Bạo lực không mang lại hòa bình... Ta sẽ dùng Năng Lượng Thuật chấm dứt chiến tranh trăm năm ngay tại đây!" },
    ],
    s3_4_victory: [
      { speaker: "Katara", portrait: "katara", title: "Hòa Bình Cho Thế Giới", text: "Cậu đã chiến thắng mà không đánh mất chính mình! Bốn quốc gia đã thoát khỏi bóng tối trăm năm!" },
      { speaker: "Iroh", portrait: "iroh", title: "Chén Trà Hòa Bình", text: "Hành trình khép lại... Nhưng vẫn còn một chương cuối cùng chờ cháu: Quyển 4 — Di Sản Phong Tộc!" },
    ],

    // === QUYỂN 4: PHONG (DI SẢN KHÍ TỘC) ===
    s4_1_intro: [
      { speaker: "Aang", portrait: "aang", title: "Đêm Đỏ Khí Tự (Hồi Ức)", text: "Đây là ký ức từ một trăm năm trước... Nơi Sư phụ Gyatso một mình đứng ra bảo vệ các đệ tử trước đạo quân Hỏa Quốc." },
      { speaker: "Sư Phụ Gyatso", portrait: "gyatso", title: "Đại Sư Khí Tộc", text: "Dù thế giới có chìm trong lửa đỏ, con gió của sự tự do và lòng nhân ái vẫn sẽ không bao giờ tắt!" },
    ],
    s4_1_boss_intro: [
      { speaker: "Sư Phụ Gyatso", portrait: "gyatso", title: "Đại Sư Khí Tộc", text: "Hãy đứng vững nào Aang! Chứng minh cho ta thấy con đã trưởng thành thành một bậc thầy Phong Thuật thực thụ!" },
    ],
    s4_1_victory: [
      { speaker: "Aang", portrait: "aang_avatar", title: "Tri Ân Tiền Nhân", text: "Con sẽ không bao giờ quên bài học của thầy... Linh hồn Khí Tộc vẫn luôn sống mãi trong từng cơn gió!" },
    ],
    s4_2_intro: [
      { speaker: "Toph", portrait: "toph", title: "Tây Khí Tự Lộn Ngược", text: "Ngôi đền cổ treo ngược dưới vách đá thế này đúng là kỳ quặc thật! Chắc chắn có sát thủ đang rình rập!" },
      { speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Coi chừng! Tên Hỏa Nhãn Nổ đó bắn tia phát nổ chỉ bằng ánh nhìn trên trán!" },
    ],
    s4_2_boss_intro: [
      { speaker: "Combustion Man", portrait: "combustion_man", title: "Sát Thủ Hỏa Nhãn Nổ", text: "...! *(Hít một hơi thật sâu, dấu ấn đỏ trên trán lóe sáng chuẩn bị phóng tia nổ cực đại!)*" },
      { speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Lấy đúng nhịp lúc hắn tụ lực — đánh trúng trán để phản công!" },
    ],
    s4_2_victory: [
      { speaker: "Aang", portrait: "aang", title: "Tây Khí Tự Thanh Tịnh", text: "Tây Khí Tự đã bình yên trở lại! Đường dẫn vào Cõi Linh Giới và 7 Luân Xa đã mở rộng!" },
    ],
    s4_3_intro: [
      { speaker: "Guru Pathik", portrait: "guru_pathik", title: "Bậc Thầy 7 Luân Xa", text: "Để dòng năng lượng Thế Thần chảy thông suốt, hãy buông bỏ nỗi sợ hãi và những tiếc nuối trong lòng!" },
      { speaker: "Iroh", portrait: "iroh", title: "Trà Đạo & Minh Triết", text: "Giữ tâm tĩnh lặng giữa bão tố — con sẽ thấy sức mạnh lớn nhất nằm ngay bên trong." },
    ],
    s4_3_boss_intro: [
      { speaker: "Hoàng Tử Zuko", portrait: "zuko", title: "Ảo Ảnh Thử Thách", text: "Không có lối tắt nào cho sức mạnh thực sự đâu Avatar! Hãy chứng minh ngươi đã hoàn toàn làm chủ tâm trí!" },
    ],
    s4_3_victory: [
      { speaker: "Aang", portrait: "aang_avatar", title: "Linh Lực Hội Tụ", text: "Bảy Luân Xa đã khai mở rực sáng! Bốn Ngôi Đền Khí đang đồng loạt vang vọng!" },
    ],
    s4_4_intro: [
      { speaker: "Aang", portrait: "aang_avatar", title: "Cõi Linh Giới — 4 Đền Hội Tụ", text: "Bốn hòn đảo Thủy, Thổ, Hỏa, Phong đang lơ lửng giữa cực quang... Nơi đây lưu giữ ý chí của các Thế Thần tiền nhiệm!" },
      { speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Dù thử thách cuối cùng có khó khăn tới đâu, cả đội Avatar luôn ở ngay bên cạnh cậu!" },
    ],
    s4_4_boss_intro: [
      { speaker: "Avatar Yangchen", portrait: "yangchen", title: "Đại Sư Thế Thần Khí Tộc", text: "Một Thế Thần không chỉ tìm sự thanh tịnh cho riêng mình — trách nhiệm của ngươi thuộc về toàn nhân loại. Hãy đón nhận phép thử cuối cùng!" },
    ],
    s4_4_victory: [
      { speaker: "Avatar Yangchen", portrait: "yangchen", title: "Chứng Nhận Thế Thần", text: "Chúc mừng con, Aang. Ngươi đã xứng đáng mang cân bằng trở lại cho cả bốn quốc gia!" },
      { speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Yip yip!! Lên lưng Appa về nhà ăn mừng một bữa tiệc Nam Thủy Tộc linh đình thôi cả đội!!" },
    ],
    // === 12 ĐẠI CẢNH MỞ RỘNG ===
    s_kyoshi_intro: [{ speaker: "Suki", portrait: "suki", title: "Thủ Lĩnh Chiến Binh Kyoshi", text: "Chào mừng tới Đảo Kyoshi! Cẩn thận dưới vùng vịnh sâu — Thủy Quái Unagi đang nổi dậy!" }],
    s_kyoshi_boss: [{ speaker: "Suki", portrait: "suki", title: "Thủ Lĩnh Chiến Binh Kyoshi", text: "Dùng Phong thuật lướt trên sóng để né tia phun nước áp lực của Unagi!" }],
    s_kyoshi_vic: [{ speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Thật là một chuyến phiêu lưu nhớ đời trên Đảo Kyoshi! Tạm biệt Suki nhé!" }],
    s_roku_intro: [{ speaker: "Avatar Roku", portrait: "roku", title: "Thế Thần Tiền Nhiệm", text: "Nhanh lên Aang! Hãy tới gian thờ trước khi ánh mặt trời Đông Chí tắt để lắng nghe cảnh báo về Sao Chổi Sozin!" }],
    s_roku_boss: [{ speaker: "Đô Đốc Zhao", portrait: "zhao", title: "Đô Đốc Hỏa Quốc", text: "Ngươi sẽ không bao giờ kịp bước chân vào ngôi đền này đâu Thế Thần!" }],
    s_roku_vic: [{ speaker: "Avatar Roku", portrait: "roku", title: "Thế Thần Tiền Nhiệm", text: "Hãy học đủ cả 4 nguyên tố trước khi Sao Chổi Sozin quay trở lại!" }],
    s_jet_intro: [{ speaker: "Jet", portrait: "jet", title: "Thủ Lĩnh Chiến Binh Tự Do", text: "Rừng cây này là pháo đài của bọn tớ! Đừng cản kế hoạch quét sạch quân Hỏa Quốc!" }],
    s_jet_boss: [{ speaker: "Jet", portrait: "jet", title: "Song Kiếm Móc", text: "Xem cậu đỡ nổi cặp song kiếm móc này trên ngọn cây không!" }],
    s_jet_vic: [{ speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Không thể dùng hận thù đáp trả hận thù... Chúng ta phải bảo vệ cả những người vô tội!" }],
    s_nair_intro: [{ speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Bắc Khí Tự đã biến thành pháo đài khinh khí cầu! Chặn đứng đoàn Xe Tăng Hỏa Quốc đang leo núi!" }],
    s_nair_boss: [{ speaker: "Hoàng Tử Zuko", portrait: "zuko", title: "Hoàng Tử Lưu Đày", text: "Tránh ra! Dù có ở trên đỉnh núi mây này ta vẫn sẽ bắt bằng được Thế Thần!" }],
    s_nair_vic: [{ speaker: "Aang", portrait: "aang", title: "Tiết Khí Sư Cuối Cùng", text: "Những người tị nạn đã giữ vững được ngôi đền! Ta thấy bóng dáng Khí Tộc lại bay trên bầu trời!" }],
    s_swamp_intro: [{ speaker: "Aang", portrait: "aang", title: "Đầm Lầy Sương Mù", text: "Cây cổ thụ khổng lồ này kết nối mọi sự sống... Khoan đã, một quái vật dây leo vừa trồi lên từ làn sương!" }],
    s_swamp_boss: [{ speaker: "Huu", portrait: "huu", title: "Hộ Vệ Đầm Lầy", text: "Thời gian chỉ là ảo ảnh — hãy dùng trái tim lắng nghe hơi thở của rừng rậm!" }],
    s_swamp_vic: [{ speaker: "Huu", portrait: "huu", title: "Hộ Vệ Đầm Lầy", text: "Các cháu rồi sẽ gặp người bạn mới trong tầm nhìn của đầm lầy — một cô gái mù dậm chân rung chuyển đất đá!" }],
    s_serpent_intro: [{ speaker: "Katara", portrait: "katara", title: "Đèo Mãng Xà", text: "Dải đá hẹp giữa bão biển này đầy nguy hiểm — cẩn thận con Rắn Biển Khổng Lồ đang trồi lên!" }],
    s_serpent_boss: [{ speaker: "Sokka", portrait: "sokka", title: "Chiến Binh Nam Thủy Tộc", text: "Nó to gấp mười lần con cá mình từng câu! Giữ vững mặt đường đá nhé Aang!" }],
    s_serpent_vic: [{ speaker: "Suki", portrait: "suki", title: "Thủ Lĩnh Chiến Binh Kyoshi", text: "Toàn bộ đoàn người tị nạn đã an toàn đặt chân tới tường thành Ba Sing Se!" }],
    s_laogai_intro: [{ speaker: "Linh Hồn Xanh", portrait: "blue_spirit", title: "Hồ Ngầm Laogai", text: "Appa đang bị giam giữ ngay dưới căn cứ bí mật này... Phá vòng vây Dai Li thôi!" }],
    s_laogai_boss: [{ speaker: "Long Feng", portrait: "long_feng", title: "Đại Thần Dai Li", text: "Ngươi dám xông vào căn cứ mật dưới Hồ Laogai sao?! Chết đi!" }],
    s_laogai_vic: [{ speaker: "Aang", portrait: "aang", title: "Đoàn Tụ Với Appa", text: "Appa ơi!! Mình tìm thấy cậu rồi!! Cảm ơn tất cả mọi người!" }],
    s_plady_intro: [{ speaker: "Nữ Thần Vẽ Mặt", portrait: "painted_lady", title: "Linh Hồn Dòng Sông", text: "Ta không bao giờ bỏ rơi những người dân vô tội bên dòng sông ô nhiễm này!" }],
    s_plady_boss: [{ speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Phá hủy nhà máy thải độc này để dòng sông lại trong xanh nào!" }],
    s_plady_vic: [{ speaker: "Nữ Thần Vẽ Mặt", portrait: "painted_lady", title: "Linh Hồn Dòng Sông", text: "Cảm ơn con, cô bé Thủy Tộc. Dòng sông lại hồi sinh rồi..." }],
    s_piandao_intro: [{ speaker: "Sokka", portrait: "sokka", title: "Đệ Tử Kiếm Thuật", text: "Hôm nay mình đã rèn xong thanh kiếm từ thiên thạch! Giờ là bài kiểm tra cuối cùng với Sư phụ Piandao!" }],
    s_piandao_boss: [{ speaker: "Kiếm Sư Piandao", portrait: "piandao", title: "Đại Sư Kiếm Thuật", text: "Tốt lắm cậu trẻ! Hãy cho ta thấy kiếm không chỉ là sắt thép mà là sự sáng tạo của người cầm kiếm!" }],
    s_piandao_vic: [{ speaker: "Kiếm Sư Piandao", portrait: "piandao", title: "Hội Bạch Liên", text: "Con sẽ còn đi rất xa, Sokka. Giữ vững thanh kiếm thiên thạch và trí tuệ của mình!" }],
    s_hama_intro: [{ speaker: "Hama", portrait: "hama", title: "Bậc Thầy Thủy Tộc Cuối Cùng", text: "Đêm Trăng Tròn này, ta sẽ dạy cháu sức mạnh thật sự ẩn sâu trong máu thịt con người..." }],
    s_hama_boss: [{ speaker: "Hama", portrait: "hama", title: "Huyết Thuật Sư", text: "Dùng nó đi Katara! Hãy để mặt trăng điều khiển từng giọt nước bên trong đối thủ!" }],
    s_hama_vic: [{ speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Cháu thề sẽ không bao giờ dùng Huyết thuật để làm hại người khác!" }],
    s_lotus_intro: [{ speaker: "Iroh", portrait: "iroh", title: "Thủ Lĩnh Hội Bạch Liên", text: "Dưới ánh sáng Sao Chổi Sozin, Hội Bạch Liên sẽ giải phóng tường thành Ba Sing Se!" }],
    s_lotus_boss: [{ speaker: "Iroh", portrait: "iroh", title: "Rồng Phương Tây", text: "Hãy thử sức cùng ta nào Aang — ngọn lửa của sự thông thái và hòa bình!" }],
    s_lotus_vic: [{ speaker: "Iroh", portrait: "iroh", title: "Giải Phóng Ba Sing Se", text: "Ba Sing Se đã thuộc về nhân dân! Một tách trà mừng chiến thắng nhé!" }],
    s_agnikai_intro: [{ speaker: "Hoàng Tử Zuko", portrait: "zuko", title: "Agni Kai Cuối Cùng", text: "Chấm dứt mọi chuyện tại đây đi Azula! Cuộc quyết đấu giành lại danh dự Hỏa Quốc bắt đầu!" }],
    s_agnikai_boss: [{ speaker: "Công Chúa Azula", portrait: "azula", title: "Ngọn Lửa Xanh Điên Loạn", text: "Không ai có thể đánh bại ta! Chết dưới tia sét hoàng gia đi!!" }],
    s_agnikai_vic: [{ speaker: "Katara", portrait: "katara", title: "Thủy Thuật Sư Nam Thủy Tộc", text: "Lửa xanh đã bị phong ấn trong băng! Zuko... cậu thật sự đã trở thành vị Hỏa Vương chân chính!" }],
    s_coal_intro: [{ speaker: "Katara", portrait: "katara", title: "Giàn Khoan Ngục Than", text: "Toàn bộ giàn thép giữa biển này đầy than đá! Giải phóng những Thổ thuật sư bị giam giữ ngay!" }],
    s_coal_boss: [{ speaker: "Quản Ngục Thiết Giáp", portrait: "warden", title: "Quản Ngục", text: "Trên sàn thép này các ngươi không có một tấc đất nào đâu! Đầu hàng đi!" }],
    s_coal_vic: [{ speaker: "Katara", portrait: "katara", title: "Khởi Nghĩa Thành Công", text: "Tất cả tù nhân đã đứng lên ném than đá quật ngã quân Hỏa Quốc! Tự do rồi!" }],
    s_pakku_intro: [{ speaker: "Katara", portrait: "katara", title: "Võ Đài Bắc Thủy Tộc", text: "Tôi từ chối khuất phục trước định kiến cổ hủ! Sư phụ Pakku, hãy đấu một trận công bằng!" }],
    s_pakku_boss: [{ speaker: "Sư Phụ Pakku", portrait: "pakku", title: "Đại Sư Bắc Thủy Tộc", text: "Cô bé táo bạo lắm... Để xem Thủy thuật của cháu vững tới đâu!" }],
    s_pakku_vic: [{ speaker: "Sư Phụ Pakku", portrait: "pakku", title: "Đại Sư Bắc Thủy Tộc", text: "Ý chí và tài năng của cháu rất đáng nể! Ta đồng ý truyền dạy Thủy thuật cho cháu!" }],
    s_koh_intro: [{ speaker: "Aang", portrait: "aang", title: "Hang Cổ Thụ Linh Giới", text: "Không được tỏ ra sợ hãi, giận dữ hay bất kỳ cảm xúc nào trước Koh Kẻ Trộm Mặt..." }],
    s_koh_boss: [{ speaker: "Koh", portrait: "koh", title: "Kẻ Trộm Mặt", text: "Thật thú vị khi gặp lại Thế Thần... Hãy cẩn thận đừng để lộ biểu cảm, nếu không khuôn mặt ngươi sẽ thuộc về ta!" }],
    s_koh_vic: [{ speaker: "Aang", portrait: "aang", title: "Bí Mật Tui & La", text: "Ta đã biết nơi tìm Tinh Linh Mặt Trăng và Đại Dương — phải quay lại bảo vệ Bắc Thủy Tộc ngay!" }],
    s_airship_intro: [{ speaker: "Sokka", portrait: "sokka", title: "Hải Chiến Khinh Khí Cầu", text: "Hạm đội khinh khí cầu Hỏa Quốc đang đốt cháy rừng núi! Toph, Suki — lên boong phá vỡ cánh lái ngay!" }],
    s_airship_boss: [{ speaker: "Hỏa Vương Ozai", portrait: "ozai", title: "Phoenix King", text: "Lũ sâu kiến dám cản đường hạm đội Sao Chổi của ta sao?! Thiêu rụi hết!" }],
    s_airship_vic: [{ speaker: "Sokka", portrait: "sokka", title: "Cú Cắt Khinh Khí Cầu", text: "Toàn bộ hạm đội đã gãy đôi lao xuống vực! Chúng ta cứu được cả Thổ Quốc rồi!!" }],
  };

  class StageWorld {
    constructor(stageId = 0) {
      this.stageId = stageId;
      this.loadStage(stageId);
    }

    loadStage(stageId = 0) {
      const clamped = Math.max(0, Math.min(STAGES_META.length - 1, stageId));
      this.stageId = clamped;
      const meta = STAGES_META[clamped];
      this.meta = meta;
      this.width = Math.max(6600, (meta.width || 5200) + 1600);
      this.height = 720;
      this.activeLock = null;
      this.activeEncounter = null;
      this.goArrowTimer = 0;
      this.pickups = [];
      this.interactiveNodes = [];
      this.bridges = [];
      this.npcs = [];

      const gStyle = meta.groundStyle || "snow";
      const endStyle = meta.endGroundStyle || gStyle;
      const w = this.width;
      const bossTrigger = w - 1420;
      const bossX = w - 580;
      const midY = gStyle === "snow" ? 590 : 586;

      // 7 distinct ATLA biome terrain archetypes mapped per stage
      const archetypeMap = {
        0: "water_ice", 3: "water_ice", 21: "water_ice",
        1: "air_temple", 12: "air_temple", 13: "air_temple", 14: "air_temple", 15: "air_temple", 19: "air_temple",
        2: "fire_ship", 8: "fire_ship", 9: "fire_ship", 11: "fire_ship", 28: "fire_ship", 30: "fire_ship", 31: "fire_ship",
        4: "earth_cliff", 5: "earth_cliff", 7: "earth_cliff", 22: "earth_cliff", 29: "earth_cliff",
        6: "desert_dunes",
        16: "swamp_forest", 18: "swamp_forest", 20: "swamp_forest", 23: "swamp_forest", 25: "swamp_forest",
        10: "volcano_temple", 17: "volcano_temple", 24: "volcano_temple", 26: "volcano_temple", 27: "volcano_temple",
      };
      const arch = archetypeMap[meta.id] || "earth_cliff";
      this.archetype = arch;

      if (arch === "water_ice") {
        // Immediate opening ice chasm + glacier shelf + second chasm with Ice Bridges
        this.segments = [
          { startX: 0, endX: 360, y: midY, yEnd: midY, style: gStyle },
          { startX: 360, endX: 600, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 600, endX: 820, y: midY - 12, yEnd: midY - 52, style: gStyle },
          { startX: 820, endX: 1200, y: midY - 52, yEnd: midY - 52, style: gStyle },
          { startX: 1200, endX: 1420, y: midY - 52, yEnd: midY, style: gStyle },
          { startX: 1420, endX: 2120, y: midY, yEnd: midY, style: gStyle },
          { startX: 2120, endX: 2380, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 2380, endX: 2860, y: midY - 48, yEnd: midY - 48, style: gStyle },
          { startX: 2860, endX: 3120, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 3120, endX: 3340, y: midY - 48, yEnd: midY, style: gStyle },
          { startX: 3340, endX: 4720, y: midY, yEnd: midY, style: endStyle },
          { startX: 4720, endX: 5260, y: midY, yEnd: midY - 36, style: endStyle },
          { startX: 5260, endX: w, y: midY - 6, yEnd: midY - 6, style: endStyle },
        ];
        this.bridges = [
          { x: 350, y: midY - 10, w: 260, bridgeIdx: 0 },
          { x: 2110, y: midY - 24, w: 280, bridgeIdx: 0 },
          { x: 2850, y: midY - 48, w: 280, bridgeIdx: 0 },
        ];
        this.platforms = [
          { x: 350, y: midY - 10, w: 260, style: gStyle, isBridge: true },
          { x: 2110, y: midY - 24, w: 280, style: gStyle, isBridge: true },
          { x: 2850, y: midY - 48, w: 280, style: gStyle, isBridge: true },
          { x: 640, y: midY - 156, w: 210, style: gStyle },
          { x: 1120, y: midY - 160, w: 230, style: gStyle },
          { x: 1680, y: midY - 150, w: 220, style: gStyle },
          { x: 2500, y: midY - 178, w: 230, style: gStyle },
          { x: 3620, y: midY - 128, w: 230, style: endStyle },
          { x: 4220, y: midY - 148, w: 230, style: endStyle },
          { x: 4920, y: midY - 164, w: 220, style: endStyle },
          { x: bossTrigger + 160, y: midY - 144, w: 230, style: endStyle },
          { x: bossTrigger + 760, y: midY - 144, w: 230, style: endStyle },
        ];
        this.interactiveNodes = [
          { type: "air_updraft", x: 310, y: midY },
          { type: "earth_node", x: 960, y: midY - 52, raised: false, style: gStyle },
          { type: "air_updraft", x: 2050, y: midY },
          { type: "earth_rock_wall", x: 2660, y: midY - 48, hp: 2, broken: false, drop: "heal" },
          { type: "earth_node", x: 3940, y: midY, raised: false, style: endStyle },
          { type: "earth_node", x: bossTrigger + 470, y: midY - 6, raised: false, style: endStyle },
        ];
      } else if (arch === "air_temple") {
        // Immediate temple cloud chasm + stone arch bridge + high courtyard spires
        const spireY = midY - 76;
        this.segments = [
          { startX: 0, endX: 380, y: midY, yEnd: midY, style: gStyle },
          { startX: 380, endX: 620, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 620, endX: 1120, y: midY - 56, yEnd: midY - 56, style: gStyle },
          { startX: 1120, endX: 1360, y: midY - 56, yEnd: midY, style: gStyle },
          { startX: 1360, endX: 2140, y: midY, yEnd: midY, style: gStyle },
          { startX: 2140, endX: 2440, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 2440, endX: 2860, y: spireY, yEnd: spireY, style: gStyle },
          { startX: 2860, endX: 3180, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 3180, endX: 4720, y: midY, yEnd: midY, style: endStyle },
          { startX: 4720, endX: 5020, y: 820, yEnd: 820, style: endStyle, gap: true },
          { startX: 5020, endX: 5300, y: midY - 50, yEnd: midY - 50, style: endStyle },
          { startX: 5300, endX: w, y: midY - 6, yEnd: midY - 6, style: endStyle },
        ];
        this.bridges = [
          { x: 370, y: midY - 24, w: 260, bridgeIdx: 2 },
          { x: 2130, y: midY - 34, w: 320, bridgeIdx: 2 },
          { x: 4710, y: midY - 26, w: 320, bridgeIdx: 2 },
        ];
        this.platforms = [
          { x: 370, y: midY - 24, w: 260, style: gStyle, isBridge: true },
          { x: 2130, y: midY - 34, w: 320, style: gStyle, isBridge: true },
          { x: 4710, y: midY - 26, w: 320, style: endStyle, isBridge: true },
          { x: 2880, y: spireY - 20, w: 260, style: gStyle },
          { x: 700, y: midY - 178, w: 210, style: gStyle },
          { x: 1120, y: midY - 154, w: 220, style: gStyle },
          { x: 1680, y: midY - 168, w: 220, style: gStyle },
          { x: 2540, y: spireY - 144, w: 230, style: gStyle },
          { x: 3640, y: midY - 142, w: 230, style: endStyle },
          { x: 4160, y: midY - 172, w: 230, style: endStyle },
          { x: bossTrigger + 160, y: midY - 150, w: 230, style: endStyle },
          { x: bossTrigger + 760, y: midY - 150, w: 230, style: endStyle },
        ];
        this.interactiveNodes = [
          { type: "air_updraft", x: 320, y: midY },
          { type: "air_updraft", x: 2060, y: midY },
          { type: "air_updraft", x: 2810, y: spireY },
          { type: "earth_rock_wall", x: 2620, y: spireY, hp: 2, broken: false, drop: "heal" },
          { type: "air_updraft", x: 4650, y: midY },
          { type: "earth_node", x: bossTrigger + 470, y: midY - 6, raised: false, style: endStyle },
        ];
      } else if (arch === "fire_ship") {
        // Immediate iron ramp up to upper steel deck + boiling chasm + catwalk bridge
        const deckY = midY - 58;
        this.segments = [
          { startX: 0, endX: 340, y: midY, yEnd: midY, style: gStyle },
          { startX: 340, endX: 560, y: midY, yEnd: deckY, style: gStyle },
          { startX: 560, endX: 980, y: deckY, yEnd: deckY, style: gStyle },
          { startX: 980, endX: 1200, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 1200, endX: 1420, y: deckY, yEnd: midY, style: gStyle },
          { startX: 1420, endX: 2140, y: midY, yEnd: midY, style: gStyle },
          { startX: 2140, endX: 2400, y: midY, yEnd: deckY, style: gStyle },
          { startX: 2400, endX: 2780, y: deckY, yEnd: deckY, style: gStyle },
          { startX: 2780, endX: 3120, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 3120, endX: 3340, y: deckY, yEnd: midY, style: gStyle },
          { startX: 3340, endX: 4720, y: midY, yEnd: midY, style: endStyle },
          { startX: 4720, endX: 4980, y: 820, yEnd: 820, style: endStyle, gap: true },
          { startX: 4980, endX: 5280, y: midY - 36, yEnd: midY - 36, style: endStyle },
          { startX: 5280, endX: w, y: midY - 6, yEnd: midY - 6, style: endStyle },
        ];
        this.bridges = [
          { x: 970, y: deckY + 2, w: 240, bridgeIdx: 3 },
          { x: 2770, y: deckY + 2, w: 360, bridgeIdx: 3 },
          { x: 4710, y: midY - 18, w: 280, bridgeIdx: 3 },
        ];
        this.platforms = [
          { x: 970, y: deckY + 2, w: 240, style: gStyle, isBridge: true },
          { x: 2770, y: deckY + 2, w: 360, style: gStyle, isBridge: true },
          { x: 4710, y: midY - 18, w: 280, style: endStyle, isBridge: true },
          { x: 620, y: deckY - 126, w: 220, style: gStyle },
          { x: 1180, y: midY - 144, w: 240, style: gStyle },
          { x: 1620, y: midY - 148, w: 240, style: gStyle },
          { x: 2480, y: deckY - 136, w: 240, style: gStyle },
          { x: 3580, y: midY - 128, w: 230, style: endStyle },
          { x: 4160, y: midY - 146, w: 240, style: endStyle },
          { x: 5000, y: midY - 168, w: 220, style: endStyle },
          { x: bossTrigger + 160, y: midY - 142, w: 230, style: endStyle },
          { x: bossTrigger + 760, y: midY - 142, w: 230, style: endStyle },
        ];
        this.interactiveNodes = [
          { type: "earth_node", x: 820, y: deckY, raised: false, style: gStyle },
          { type: "earth_rock_wall", x: 2660, y: deckY, hp: 2, broken: false, drop: "heal" },
          { type: "earth_node", x: 3980, y: midY, raised: false, style: endStyle },
          { type: "air_updraft", x: 4650, y: midY },
          { type: "earth_node", x: bossTrigger + 470, y: midY - 6, raised: false, style: endStyle },
        ];
      } else if (arch === "desert_dunes") {
        // Immediate rolling sloped sand dunes from x=320 onward!
        this.segments = [
          { startX: 0, endX: 320, y: midY, yEnd: midY, style: gStyle },
          { startX: 320, endX: 700, y: midY, yEnd: midY - 68, style: gStyle },
          { startX: 700, endX: 1100, y: midY - 68, yEnd: midY - 12, style: gStyle },
          { startX: 1100, endX: 1520, y: midY - 12, yEnd: midY - 56, style: gStyle },
          { startX: 1520, endX: 2140, y: midY - 56, yEnd: midY - 24, style: gStyle },
          { startX: 2140, endX: 2560, y: midY - 24, yEnd: midY - 82, style: gStyle },
          { startX: 2560, endX: 2940, y: midY - 82, yEnd: midY - 14, style: gStyle },
          { startX: 2940, endX: 3340, y: midY - 14, yEnd: midY, style: gStyle },
          { startX: 3340, endX: 4720, y: midY, yEnd: midY, style: endStyle },
          { startX: 4720, endX: 5280, y: midY, yEnd: midY - 52, style: endStyle },
          { startX: 5280, endX: w, y: midY - 6, yEnd: midY - 6, style: endStyle },
        ];
        this.bridges = [];
        this.platforms = [
          { x: 520, y: midY - 168, w: 220, style: gStyle },
          { x: 1120, y: midY - 154, w: 230, style: gStyle },
          { x: 1680, y: midY - 154, w: 230, style: gStyle },
          { x: 2480, y: midY - 208, w: 240, style: gStyle },
          { x: 3020, y: midY - 148, w: 220, style: gStyle },
          { x: 3620, y: midY - 132, w: 230, style: endStyle },
          { x: 4180, y: midY - 150, w: 230, style: endStyle },
          { x: 4960, y: midY - 178, w: 220, style: endStyle },
          { x: bossTrigger + 160, y: midY - 144, w: 230, style: endStyle },
          { x: bossTrigger + 760, y: midY - 144, w: 230, style: endStyle },
        ];
        this.interactiveNodes = [
          { type: "air_updraft", x: 2380, y: midY - 56 },
          { type: "earth_rock_wall", x: 2740, y: midY - 54, hp: 2, broken: false, drop: "heal" },
          { type: "earth_node", x: 3960, y: midY, raised: false, style: endStyle },
          { type: "earth_rock_wall", x: 4880, y: midY - 18, hp: 2, broken: false, drop: "chi" },
          { type: "earth_node", x: bossTrigger + 470, y: midY - 6, raised: false, style: endStyle },
        ];
      } else if (arch === "swamp_forest") {
        // Immediate misty river + wooden rope bridge + raised root bank!
        const bankY = midY - 46;
        this.segments = [
          { startX: 0, endX: 360, y: midY, yEnd: midY, style: gStyle },
          { startX: 360, endX: 620, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 620, endX: 1120, y: bankY, yEnd: bankY, style: gStyle },
          { startX: 1120, endX: 1360, y: bankY, yEnd: midY, style: gStyle },
          { startX: 1360, endX: 2140, y: midY, yEnd: midY, style: gStyle },
          { startX: 2140, endX: 2440, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 2440, endX: 2940, y: bankY, yEnd: bankY, style: gStyle },
          { startX: 2940, endX: 3240, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 3240, endX: 4720, y: midY, yEnd: midY, style: endStyle },
          { startX: 4720, endX: 5280, y: midY, yEnd: midY - 42, style: endStyle },
          { startX: 5280, endX: w, y: midY - 6, yEnd: midY - 6, style: endStyle },
        ];
        this.bridges = [
          { x: 350, y: midY - 18, w: 280, bridgeIdx: 1 },
          { x: 2130, y: midY - 22, w: 320, bridgeIdx: 1 },
          { x: 2930, y: bankY + 2, w: 320, bridgeIdx: 1 },
        ];
        this.platforms = [
          { x: 350, y: midY - 18, w: 280, style: gStyle, isBridge: true },
          { x: 2130, y: midY - 22, w: 320, style: gStyle, isBridge: true },
          { x: 2930, y: bankY + 2, w: 320, style: gStyle, isBridge: true },
          { x: 700, y: bankY - 128, w: 220, style: gStyle },
          { x: 1160, y: midY - 142, w: 230, style: gStyle },
          { x: 1680, y: midY - 150, w: 230, style: gStyle },
          { x: 2560, y: bankY - 142, w: 240, style: gStyle },
          { x: 3620, y: midY - 128, w: 230, style: endStyle },
          { x: 4160, y: midY - 154, w: 230, style: endStyle },
          { x: 4960, y: midY - 174, w: 220, style: endStyle },
          { x: bossTrigger + 160, y: midY - 144, w: 230, style: endStyle },
          { x: bossTrigger + 760, y: midY - 144, w: 230, style: endStyle },
        ];
        this.interactiveNodes = [
          { type: "earth_node", x: 960, y: bankY, raised: false, style: gStyle },
          { type: "air_updraft", x: 2500, y: bankY },
          { type: "earth_rock_wall", x: 2780, y: bankY, hp: 2, broken: false, drop: "heal" },
          { type: "earth_node", x: 3960, y: midY, raised: false, style: endStyle },
          { type: "earth_node", x: bossTrigger + 470, y: midY - 6, raised: false, style: endStyle },
        ];
      } else {
        // earth_cliff & volcano_temple: Immediate sloped cliff terrace right at x=340!
        const ridgeY = midY - 66;
        const bIdx = arch === "volcano_temple" ? 3 : 2;
        this.segments = [
          { startX: 0, endX: 340, y: midY, yEnd: midY, style: gStyle },
          { startX: 340, endX: 580, y: midY, yEnd: ridgeY, style: gStyle },
          { startX: 580, endX: 1080, y: ridgeY, yEnd: ridgeY, style: gStyle },
          { startX: 1080, endX: 1340, y: ridgeY, yEnd: midY, style: gStyle },
          { startX: 1340, endX: 2140, y: midY, yEnd: midY, style: gStyle },
          { startX: 2140, endX: 2420, y: midY, yEnd: ridgeY, style: gStyle },
          { startX: 2420, endX: 2860, y: ridgeY, yEnd: ridgeY, style: gStyle },
          { startX: 2860, endX: 3140, y: 820, yEnd: 820, style: gStyle, gap: true },
          { startX: 3140, endX: 3340, y: ridgeY, yEnd: midY, style: gStyle },
          { startX: 3340, endX: 4720, y: midY, yEnd: midY, style: endStyle },
          { startX: 4720, endX: 4980, y: midY, yEnd: midY - 48, style: endStyle },
          { startX: 4980, endX: 5280, y: midY - 48, yEnd: midY - 48, style: endStyle },
          { startX: 5280, endX: w, y: midY - 6, yEnd: midY - 6, style: endStyle },
        ];
        this.bridges = [{ x: 2852, y: ridgeY + 2, w: 296, bridgeIdx: bIdx }];
        this.platforms = [
          { x: 2852, y: ridgeY + 2, w: 296, style: gStyle, isBridge: true },
          { x: 640, y: ridgeY - 124, w: 210, style: gStyle },
          { x: 1120, y: midY - 144, w: 230, style: gStyle },
          { x: 1620, y: midY - 146, w: 240, style: gStyle },
          { x: 2240, y: midY - 135, w: 210, style: gStyle },
          { x: 2520, y: ridgeY - 142, w: 230, style: gStyle },
          { x: 3560, y: midY - 124, w: 230, style: endStyle },
          { x: 4120, y: midY - 148, w: 240, style: endStyle },
          { x: 4980, y: midY - 178, w: 220, style: endStyle },
          { x: bossTrigger + 160, y: midY - 142, w: 230, style: endStyle },
          { x: bossTrigger + 760, y: midY - 142, w: 230, style: endStyle },
        ];
        this.interactiveNodes = [
          { type: "earth_node", x: 840, y: ridgeY, raised: false, style: gStyle },
          { type: "earth_node", x: 2480, y: ridgeY, raised: false, style: gStyle },
          { type: "earth_rock_wall", x: 2740, y: ridgeY, hp: 2, broken: false, drop: "heal" },
          { type: "air_updraft", x: 2810, y: ridgeY },
          { type: "earth_node", x: 3960, y: midY, raised: false, style: endStyle },
          { type: "earth_rock_wall", x: 4880, y: midY - 22, hp: 2, broken: false, drop: "chi" },
          { type: "earth_node", x: bossTrigger + 470, y: midY - 6, raised: false, style: endStyle },
        ];
      }

      // Story-appropriate friendly NPCs positioned cleanly away from signpost
      const shrineSafe = this.getNearestSafeGround(Math.min(5160, bossTrigger - 300));
      const shrineX = shrineSafe.x;
      const shrineY = shrineSafe.y;
      const npc2Safe = this.getNearestSafeGround(shrineX - 78);
      if (meta.id === 2) {
        // Stage 1-3 (Blue Spirit Fortress): Blue Spirit waits near shrine
        this.npcs = [
          { sprite: "zuko_blue_spirit", anim: "idle", name: "Linh Hồn Xanh", x: npc2Safe.x, y: npc2Safe.y, facing: 1 },
        ];
      } else {
        const npcStart =
          meta.bookId === 0 ? { sprite: "katara", name: "Katara" } :
          meta.bookId === 1 ? { sprite: "toph", name: "Toph" } :
          meta.bookId === 2 ? { sprite: "sokka", name: "Sokka" } :
          { sprite: "katara", name: "Katara" };
        this.npcs = [
          { sprite: npcStart.sprite, anim: "idle", name: npcStart.name, x: 110, y: this.getGroundY(110), facing: 1 },
          { sprite: meta.bookId >= 1 ? "toph" : "sokka", anim: "idle", name: meta.bookId >= 1 ? "Toph" : "Sokka", x: npc2Safe.x, y: npc2Safe.y, facing: 1 },
        ];
      }

      // Intentional crate placement (3 meaningful spots per stage — NEVER spamming combat platforms!)
      const highRewardPlat = this.platforms.find((p) => !p.isBridge && p.x > 500 && p.x < 3000 && p.y <= midY - 155) || this.platforms.find((p) => !p.isBridge);
      const firstRockWall = this.interactiveNodes.find((n) => n.type === "earth_rock_wall");
      this.props = [];
      if (highRewardPlat) {
        this.props.push({ x: Math.round(highRewardPlat.x + highRewardPlat.w * 0.5), y: highRewardPlat.y, hp: 1, drop: "chi", broken: false });
      }
      if (firstRockWall) {
        this.props.push({ x: firstRockWall.x + 84, y: this.getGroundY(firstRockWall.x + 84), hp: 1, drop: "heal", broken: false });
      }
      this.props.push({ x: shrineX + 76, y: this.getGroundY(shrineX + 76), hp: 1, drop: "heal", broken: false });

      this.shrines = [{ x: shrineX, y: shrineY, activated: false }];
      const signX = 230;
      this.signs = [
        {
          x: signX,
          y: this.getGroundY(signX) - 140,
          title: `MÀN ${meta.code}: ${meta.title.toUpperCase()}`,
          desc: "[A/D] Chạy • [Space] Nhảy/Lướt • [3/F] Thổ Thuật dựng trụ & phá đá • Khe gió bay cao",
        },
      ];

      // Place ranged enemies on elevated platforms & melee guards on ground
      const book = meta.bookId;
      const w1Spawns =
        meta.id === 6
          ? [{ kind: "sandbender", x: 1220, y: midY - 138 }, { kind: "buzzard_wasp", x: 1620, y: midY - 154 }, { kind: "sandbender", x: 1840 }]
          : meta.id === 7
          ? [{ kind: "dai_li_agent", x: 1360 }, { kind: "mai_enemy", x: 1680, y: midY - 146 }, { kind: "dai_li_agent", x: 1840 }]
          : meta.id === 8
          ? [{ kind: "fire_tank", x: 1460 }, { kind: "firebender", x: 1700, y: midY - 148 }]
          : meta.id === 9
          ? [{ kind: "mai_ty_lee", x: 1380 }, { kind: "mai_enemy", x: 1680, y: midY - 148 }, { kind: "firebender", x: 1860 }]
          : book === 0
          ? [{ kind: "fire_grunt", x: 1320 }, { kind: "fire_grunt", x: 1560 }, { kind: "firebender", x: 1740, y: midY - 148 }]
          : book === 1
          ? [{ kind: "shield_captain", x: 1360 }, { kind: "dai_li_agent", x: 1680, y: midY - 146 }, { kind: "fire_grunt", x: 1840 }]
          : [{ kind: "shield_captain", x: 1360 }, { kind: "firebender", x: 1700, y: midY - 148 }, { kind: "shield_captain", x: 1840 }];

      const w2Spawns =
        meta.id === 6
          ? [{ kind: "sandbender", x: 3720, y: midY - 132 }, { kind: "buzzard_wasp", x: 4220, y: midY - 150 }, { kind: "buzzard_wasp", x: 4400 }]
          : meta.id === 7
          ? [{ kind: "dai_li_agent", x: 3880 }, { kind: "dai_li_agent", x: 4220, y: midY - 148 }, { kind: "shield_captain", x: 4400 }]
          : meta.id === 8
          ? [{ kind: "fire_tank", x: 3940 }, { kind: "shield_captain", x: 4240 }, { kind: "firebender", x: 4260, y: midY - 146 }]
          : meta.id === 9
          ? [{ kind: "mai_ty_lee", x: 3880 }, { kind: "shield_captain", x: 4160 }, { kind: "firebender", x: 4260, y: midY - 146 }]
          : book <= 1
          ? [{ kind: "fire_grunt", x: 3880 }, { kind: "shield_captain", x: 4160 }, { kind: "firebender", x: 4260, y: midY - 148 }]
          : [{ kind: "shield_captain", x: 3880 }, { kind: "firebender", x: 3680, y: midY - 128 }, { kind: "firebender", x: 4260, y: midY - 148 }, { kind: "shield_captain", x: 4500 }];

      this.encounters = [
        {
          id: `${meta.code}_w1`,
          triggerX: 980,
          lock: { minX: 760, maxX: 2120 },
          banner: `TIỀN TUYẾN: ${meta.title.toUpperCase()}!`,
          triggered: false,
          cleared: false,
          spawns: w1Spawns,
        },
        {
          id: `${meta.code}_w2`,
          triggerX: 3540,
          lock: { minX: 3360, maxX: 4680 },
          banner: `ĐỘT KÍCH: ${meta.subtitle.toUpperCase()}!`,
          triggered: false,
          cleared: false,
          spawns: w2Spawns,
        },
        {
          id: `${meta.code}_boss`,
          triggerX: bossTrigger,
          lock: { minX: Math.max(0, bossTrigger - 140), maxX: Math.min(w, w - 100) },
          dialogue: meta.bossIntroKey,
          banner: `BOSS ${meta.code}: ${meta.bossName.toUpperCase()}!`,
          isBossArena: true,
          triggered: false,
          cleared: false,
          spawns: [{ kind: meta.bossKind, x: bossX, hpOverride: meta.bossHp }],
        },
      ];
    }

    getZoneName() {
      const m = this.meta || STAGES_META[0];
      const b = BOOKS_META[m.bookId] || BOOKS_META[0];
      return `${b.code} (${b.name}) • MÀN ${m.code}: ${m.title}`;
    }

    getGroundY(x) {
      for (const seg of this.segments) {
        if (x >= seg.startX && x <= seg.endX) {
          if (seg.gap) return 840;
          const y0 = seg.y;
          const y1 = seg.yEnd != null ? seg.yEnd : seg.y;
          if (y0 === y1 || seg.endX === seg.startX) return y0;
          const t = Math.max(0, Math.min(1, (x - seg.startX) / (seg.endX - seg.startX)));
          return y0 + (y1 - y0) * t;
        }
      }
      return 586;
    }

    getNearestSafeGround(x) {
      for (let probe = x; probe >= 80; probe -= 60) {
        const gy = this.getGroundY(probe);
        if (gy < 700) return { x: probe, y: gy };
      }
      return { x: 180, y: 586 };
    }

    triggerBendingTerrain(x, y, facing, elemIdx, game, forceAll = false) {
      for (const node of this.interactiveNodes) {
        const dist = Math.abs(node.x - x);
        if (node.type === "earth_node" && !node.raised && (elemIdx === 2 || forceAll) && dist <= 220) {
          node.raised = true;
          const topY = node.y - 122;
          this.platforms.push({ x: node.x - 54, y: topY, w: 108, style: node.style || "stone", isEarthPillar: true });
          window.GameAudio.sfx("earth_slam");
          game.camera.shake(9, 0.25);
          game.particles.spawnVfx("earth_pillar", node.x, node.y - 54, facing || 1, 1.25, 12);
          game.particles.spawnVfx("earth_dust_impact", node.x, node.y - 24, 1, 1.0, 14);
          game.particles.floatText(node.x, topY - 24, "DỰNG TRỤ ĐÁ THỔ THUẬT!", "#a3e635", 19);
        } else if (node.type === "earth_rock_wall" && !node.broken && (elemIdx === 2 || forceAll) && dist <= 220) {
          node.hp -= 1;
          window.GameAudio.sfx("earth_slam");
          game.particles.spawnVfx("earth_dust_impact", node.x, node.y - 44, facing || 1, 1.05, 16);
          game.particles.burst(node.x, node.y - 48, "#a16207", 16, 260, 5.2);
          if (node.hp <= 0 || forceAll) {
            node.broken = true;
            game.camera.shake(10, 0.28);
            this.spawnPickup(node.x, node.y - 34, node.drop || "heal");
            game.particles.floatText(node.x, node.y - 96, "PHÁ TAN TƯỜNG ĐÁ!", "#fde047", 20);
          }
        }
      }
    }

    spawnPickup(x, y, kind) {
      this.pickups.push({ x, y, vy: -220, kind, phase: 0 });
    }

    hitPropsAt(x, y, radius, game) {
      for (const p of this.props) {
        if (!p.broken && Math.abs(p.x - x) <= radius + 28 && Math.abs(p.y - 24 - y) <= 72) {
          p.broken = true;
          window.GameAudio.sfx("hit_light");
          game.particles.burst(p.x, p.y - 24, "#b45309", 14, 210, 5.0);
          this.spawnPickup(p.x, p.y - 20, p.drop);
        }
      }
    }

    update(dt, game) {
      const player = game.player;
      if (this.goArrowTimer > 0) this.goArrowTimer -= dt;

      // Air Updrafts: launch player upward & refresh jumps!
      for (const node of this.interactiveNodes) {
        if (node.type === "air_updraft") {
          if (Math.abs(player.x - node.x) < 52 && player.y >= node.y - 160 && player.y <= node.y + 18) {
            if (player.vy > -520) {
              player.vy = -680;
              player.onGround = false;
              player.jumpsLeft = 2;
              window.GameAudio.sfx("air_slash");
              game.particles.spawnVfx("air_rings", node.x, node.y - 42, 1, 0.9, 18);
            }
          }
        }
      }

      for (const sh of this.shrines) {
        if (!sh.activated && Math.abs(player.x - sh.x) < 58) {
          sh.activated = true;
          game.checkpointX = sh.x;
          game.checkpointY = sh.y;
          player.hp = player.maxHp;
          player.chi = player.maxChi;
          window.GameAudio.sfx("heal");
          game.particles.spawnVfx("spirit_heal_orb", sh.x, sh.y - 42, 1, 1.25, 16);
          game.particles.floatText(sh.x, sh.y - 108, "ĐÃ LƯU MỐC & HỒI ĐẦY HP!", "#67e8f9", 21);
        }
      }

      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        pk.phase += dt * 4;
        pk.vy += 980 * dt;
        pk.y += pk.vy * dt;
        const gy = this.getGroundY(pk.x);
        if (pk.y >= gy) {
          pk.y = gy;
          pk.vy = 0;
        }
        if (Math.abs(player.x - pk.x) < 46 && Math.abs(player.y - pk.y) < 68) {
          if (pk.kind === "heal") {
            player.hp = Math.min(player.maxHp, player.hp + 38);
            window.GameAudio.sfx("heal");
            game.particles.floatText(player.x, player.y - 96, "+38 HP Súp Mận Biển!", "#c084fc", 20);
          } else {
            player.chi = Math.min(player.maxChi, player.chi + 45);
            player.gainAvatarEnergy(25);
            window.GameAudio.sfx("heal");
            game.particles.floatText(player.x, player.y - 96, "+45 Khí & Linh Lực Avatar!", "#67e8f9", 20);
          }
          this.pickups.splice(i, 1);
        }
      }

      for (const enc of this.encounters) {
        if (!enc.triggered && player.x >= enc.triggerX) {
          enc.triggered = true;
          for (const sp of enc.spawns) {
            const sy = sp.y != null ? sp.y : this.getGroundY(sp.x);
            const enemy = new window.EnemyUnit(sp.kind, sp.x, sy);
            if (sp.hpOverride) {
              enemy.maxHp = sp.hpOverride;
              enemy.hp = sp.hpOverride;
            }
            game.enemies.push(enemy);
            if (enemy.isBoss) game.activeBoss = enemy;
          }
          if (enc.lock) {
            this.activeLock = enc.lock;
            this.activeEncounter = enc;
            game.camera.lockRange(enc.lock.minX, enc.lock.maxX);
            game.showBanner(enc.banner);
            window.GameAudio.setBgm(enc.isBossArena ? "boss" : "combat");
          }
          if (enc.dialogue && STORY_SCRIPTS[enc.dialogue]) {
            game.startDialogue(STORY_SCRIPTS[enc.dialogue]);
          }
          // Story cameo assists: Blue Spirit in 1-3, Suki in 3-2!
          if (enc.isBossArena && this.meta.id === 2) {
            game.companions.push({ sprite: "zuko_blue_spirit", anim: "slash", x: player.x - player.facing * 72, y: player.y, facing: player.facing, frame: 0, life: 2.2 });
            game.particles.floatText(player.x, player.y - 140, "Linh Hồn Xanh Yểm Trợ!", "#38bdf8", 20);
          } else if (enc.isBossArena && this.meta.id === 9) {
            game.companions.push({ sprite: "suki_assist", anim: "fan_dance", x: player.x - player.facing * 72, y: player.y, facing: player.facing, frame: 0, life: 2.2 });
            game.particles.floatText(player.x, player.y - 140, "Suki Chiến Binh Kyoshi Yểm Trợ!", "#4ade80", 20);
          }
        }
      }

      if (this.activeEncounter && !this.activeEncounter.cleared) {
        const alive = game.enemies.filter((e) => !e.dead).length;
        if (alive === 0) {
          this.activeEncounter.cleared = true;
          this.activeLock = null;
          const wasBoss = this.activeEncounter.isBossArena;
          this.activeEncounter = null;
          game.camera.unlock();
          if (!wasBoss) {
            this.goArrowTimer = 4.0;
            window.GameAudio.setBgm("explore");
            game.showBanner("KHU VỰC AN TOÀN — TIẾN LÊN PHÍA ĐÔNG! >>");
          }
        }
      }
    }

    drawParallax(ctx, camera) {
      const assets = window.AssetStore;
      const bgs = assets.atlas.backgrounds;
      const camX = camera.x;
      const meta = this.meta || STAGES_META[0];
      const styleToLayerRow = {
        snow: 0, ice: 0,
        jade: 1, crystal: 1, desert: 1,
        ship: 2, boiling: 2,
        stone: 3, air_west: 3,
      };
      const skyRow = styleToLayerRow[meta.groundStyle] ?? (meta.bookId || 0);
      const isDarkStage =
        meta.groundStyle === "ship" ||
        meta.groundStyle === "boiling" ||
        meta.groundStyle === "crystal" ||
        ["s1_3_fortress", "s4_north_pole", "s2_2_rumble", "s2_4_catacombs", "s3_1_black_sun", "s3_2_boiling_rock", "s3_4_wulong", "s3_hama", "s1_koh_cave"].includes(meta.bgKey);

      // Layer 0: Clean atmospheric sky gradient (no competing busy buildings behind parallax!)
      const skyKey = `${skyRow}_${isDarkStage ? 1 : 0}`;
      if (this._skyGradKey !== skyKey) {
        this._skyGradKey = skyKey;
        const g = ctx.createLinearGradient(0, 0, 0, 620);
        if (skyRow === 0) {
          // Arctic Water Tribe sky (deep starry twilight / aurora)
          g.addColorStop(0, isDarkStage ? "#071426" : "#0f2744");
          g.addColorStop(0.5, isDarkStage ? "#133152" : "#255780");
          g.addColorStop(1, isDarkStage ? "#1e4b6e" : "#74b3d4");
        } else if (skyRow === 1) {
          // Earth Kingdom warm golden-jade horizon
          g.addColorStop(0, isDarkStage ? "#0b1a18" : "#2c4c4a");
          g.addColorStop(0.52, isDarkStage ? "#16332c" : "#6c8c68");
          g.addColorStop(1, isDarkStage ? "#224a3e" : "#d8be85");
        } else if (skyRow === 2) {
          // Fire Nation stormy / volcanic twilight
          g.addColorStop(0, "#120a14");
          g.addColorStop(0.5, "#3b171c");
          g.addColorStop(1, "#8a3220");
        } else {
          // Air Temple crisp golden dawn sky
          g.addColorStop(0, "#1f4f82");
          g.addColorStop(0.48, "#6fa3c7");
          g.addColorStop(1, "#f4d7a4");
        }
        this._skyGrad = g;
      }
      ctx.fillStyle = this._skyGrad;
      ctx.fillRect(0, 0, 1280, 720);

      // Subtle celestial accent (Moon for Water/Night, Warm Sun for Air/Earth)
      ctx.save();
      const celX = 960 - (camX * 0.03) % 260;
      const celY = 118;
      const celGrad = ctx.createRadialGradient(celX, celY, 10, celX, celY, 130);
      if (skyRow === 0 || isDarkStage) {
        celGrad.addColorStop(0, "rgba(224, 242, 254, 0.85)");
        celGrad.addColorStop(0.3, "rgba(125, 211, 252, 0.28)");
        celGrad.addColorStop(1, "rgba(125, 211, 252, 0)");
      } else {
        celGrad.addColorStop(0, "rgba(254, 249, 195, 0.85)");
        celGrad.addColorStop(0.35, "rgba(253, 224, 71, 0.25)");
        celGrad.addColorStop(1, "rgba(253, 224, 71, 0)");
      }
      ctx.fillStyle = celGrad;
      ctx.beginPath();
      ctx.arc(celX, celY, 130, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Layer 1: Soft drifting clouds (0.14x parallax)
      const cloudsImg = assets.get(bgs.bg_layer_clouds);
      if (cloudsImg) {
        const ccw = Math.round(cloudsImg.naturalWidth / 4);
        const cch = cloudsImg.naturalHeight;
        const drift = (camX * 0.14) % 1800;
        ctx.save();
        ctx.globalAlpha = isDarkStage ? 0.22 : 0.56;
        for (let i = 0; i < 4; i++) {
          const cx = ((i * 450 - drift) % 1800 + 1800) % 1800 - 240;
          const cy = 24 + (i % 2) * 42;
          ctx.drawImage(cloudsImg, i * ccw, 0, ccw, cch, cx, cy, 240, 136);
        }
        ctx.restore();
      }

      // Layer 2: Lineless far mountain silhouette (0.22x parallax, ZERO black outlines, pure atmospheric depth)
      const farImg = assets.get(bgs.bg_far_lineless) || assets.get(bgs.bg_layer_far);
      if (farImg) {
        const fw = farImg.naturalWidth;
        const fh = Math.round(farImg.naturalHeight / 4);
        const tileW = 1120;
        const rawScroll = camX * 0.22;
        const firstIdx = Math.floor(rawScroll / tileW);
        const offset = rawScroll - firstIdx * tileW;
        ctx.save();
        ctx.globalAlpha = isDarkStage ? 0.68 : 0.82;
        for (let idx = firstIdx, x = -offset; x < 1280; idx++, x += tileW) {
          ctx.save();
          if (idx % 2 !== 0) {
            ctx.translate(x + tileW, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(farImg, 0, skyRow * fh + 4, fw, fh - 8, 0, 272, tileW + 1, 308);
          } else {
            ctx.drawImage(farImg, 0, skyRow * fh + 4, fw, fh - 8, x, 272, tileW + 1, 308);
          }
          ctx.restore();
        }
        ctx.restore();
      }

      // Layer 3: Sparse Modular Midground Props (0.52x parallax, wide breathing room — 60% negative space!)
      const modImg = assets.get(bgs.bg_mid_modular_props);
      if (modImg) {
        const cell = Math.round(modImg.naturalWidth / 4);
        const spacing = 460;
        const rawScroll = camX * 0.52;
        const firstIdx = Math.floor((rawScroll - 260) / spacing);
        const lastIdx = Math.ceil((rawScroll + 1540) / spacing);
        ctx.save();
        ctx.globalAlpha = isDarkStage ? 0.72 : 0.82;
        for (let idx = firstIdx; idx <= lastIdx; idx++) {
          // Leave occasional open vista gaps for breathing room
          if (((idx * 7 + (meta.id || 0)) % 5 + 5) % 5 === 0) continue;
          const propCol = (((idx * 3 + (meta.id || 0)) % 4) + 4) % 4;
          const sx = idx * spacing - rawScroll + (((idx * 53) % 70) - 35);
          const drawSize = propCol === 2 ? 185 : 210;
          const baseY = 594;
          ctx.drawImage(modImg, propCol * cell, skyRow * cell, cell, cell, sx - drawSize * 0.5, baseY - drawSize, drawSize, drawSize);
        }
        ctx.restore();
      }

      // Atmospheric depth haze separating background layers from crisp foreground gameplay!
      const haze = ctx.createLinearGradient(0, 270, 0, 620);
      if (skyRow === 0) {
        haze.addColorStop(0, "rgba(18, 42, 72, 0.0)");
        haze.addColorStop(1, "rgba(14, 34, 58, 0.30)");
      } else if (skyRow === 2) {
        haze.addColorStop(0, "rgba(28, 12, 16, 0.0)");
        haze.addColorStop(1, "rgba(24, 10, 14, 0.38)");
      } else {
        haze.addColorStop(0, "rgba(18, 28, 36, 0.0)");
        haze.addColorStop(1, "rgba(18, 28, 36, 0.24)");
      }
      ctx.fillStyle = haze;
      ctx.fillRect(0, 270, 1280, 450);

      this._lastSkyRow = skyRow;
      this._lastIsDark = isDarkStage;
    }

    drawForegroundParallax(ctx, camera) {
      const assets = window.AssetStore;
      const bgs = assets.atlas.backgrounds;
      const fgImg = assets.get(bgs.bg_fg_accents);
      if (!fgImg) return;
      const skyRow = this._lastSkyRow ?? 0;
      const cell = Math.round(fgImg.naturalWidth / 4);
      const spacing = 940;
      const rawScroll = camera.x * 1.22;
      const firstIdx = Math.floor((rawScroll - 240) / spacing);
      const lastIdx = Math.ceil((rawScroll + 1520) / spacing);
      ctx.save();
      ctx.globalAlpha = 0.82;
      for (let idx = firstIdx; idx <= lastIdx; idx++) {
        const sx = idx * spacing - rawScroll;
        const drawW = 210;
        const drawH = 148;
        ctx.save();
        if (idx % 2 !== 0) {
          ctx.translate(sx + drawW * 0.5, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(fgImg, skyRow * cell, 0, cell, cell, -drawW * 0.5, 608, drawW, drawH);
        } else {
          ctx.drawImage(fgImg, skyRow * cell, 0, cell, cell, sx - drawW * 0.5, 608, drawW, drawH);
        }
        ctx.restore();
      }
      ctx.restore();
    }

    drawWorldTerrainAndProps(ctx, camera) {
      const assets = window.AssetStore;
      const tilesImg = assets.get(assets.atlas.backgrounds.tiles);
      const viewLeft = camera.x - 120;
      const viewRight = camera.x + 1400;

      if (!this._groundGrad) {
        this._groundGrad = ctx.createLinearGradient(0, 560, 0, 720);
        this._groundGrad.addColorStop(0, "rgba(10, 18, 34, 0.28)");
        this._groundGrad.addColorStop(1, "rgba(6, 10, 22, 0.72)");
      }
      // Group contiguous non-gap segments into unified landmasses (ZERO vertical seam cuts!)
      const groundImg = assets.get(assets.atlas.backgrounds.terrain_ground);
      const styleToGroundRow = { snow: 0, ice: 0, jade: 1, ship: 2, boiling: 2, stone: 3, desert: 3, air_west: 3, crystal: 1 };
      const capStyles = {
        0: { top: "#e0f2fe", rim: "#38bdf8", body: "#1e3a5f", ink: "#0c1b2e" },
        1: { top: "#65a30d", rim: "#a3e635", body: "#3f382d", ink: "#1a1813" },
        2: { top: "#52525b", rim: "#f59e0b", body: "#27272a", ink: "#09090b" },
        3: { top: "#e7d3a8", rim: "#f5e6c4", body: "#7c6548", ink: "#291f14" },
      };

      const landmasses = [];
      let curLand = null;
      for (const seg of this.segments) {
        if (seg.gap) {
          curLand = null;
          if (seg.endX >= viewLeft && seg.startX <= viewRight) {
            const x0 = Math.max(seg.startX, viewLeft);
            const x1 = Math.min(seg.endX, viewRight);
            const cGrad = ctx.createLinearGradient(0, 625, 0, 720);
            if (seg.style === "ship" || seg.style === "boiling") {
              cGrad.addColorStop(0, "rgba(234, 88, 12, 0)");
              cGrad.addColorStop(1, "rgba(234, 88, 12, 0.52)");
            } else if (seg.style === "ice" || seg.style === "snow") {
              cGrad.addColorStop(0, "rgba(14, 165, 233, 0)");
              cGrad.addColorStop(1, "rgba(14, 165, 233, 0.42)");
            } else {
              cGrad.addColorStop(0, "rgba(15, 23, 42, 0)");
              cGrad.addColorStop(1, "rgba(15, 23, 42, 0.62)");
            }
            ctx.fillStyle = cGrad;
            ctx.fillRect(x0, 625, x1 - x0, 95);
          }
          continue;
        }
        if (!curLand) {
          curLand = { style: seg.style, segs: [seg], startX: seg.startX, endX: seg.endX };
          landmasses.push(curLand);
        } else {
          curLand.segs.push(seg);
          curLand.endX = seg.endX;
        }
      }

      for (const land of landmasses) {
        if (land.endX < viewLeft || land.startX > viewRight) continue;
        const gRow = styleToGroundRow[land.style] ?? 0;
        const pal = capStyles[gRow] || capStyles[0];

        ctx.save();
        // Build continuous landmass polygon from startX -> all segment contours -> bottom
        ctx.beginPath();
        const firstSeg = land.segs[0];
        ctx.moveTo(firstSeg.startX, 740);
        ctx.lineTo(firstSeg.startX, firstSeg.y);
        for (const s of land.segs) {
          const y0 = s.y;
          const y1 = s.yEnd != null ? s.yEnd : s.y;
          ctx.lineTo(s.startX, y0);
          ctx.lineTo(s.endX, y1);
        }
        ctx.lineTo(land.endX, 740);
        ctx.closePath();

        // Fill solid interior + clip textured wall cleanly inside the polygon
        ctx.fillStyle = pal.body;
        ctx.fill();
        ctx.clip();

        if (groundImg) {
          const gw = groundImg.naturalWidth;
          const gh = Math.round(groundImg.naturalHeight / 4);
          const minTop = Math.min(...land.segs.map((s) => Math.min(s.y, s.yEnd != null ? s.yEnd : s.y)));
          const xStart = Math.max(land.startX, Math.floor(viewLeft / 512) * 512);
          const xEnd = Math.min(land.endX, viewRight + 512);
          // Use the lower rocky/masonry texture body (skipping top 46px cap) so slopes never show flat seams
          for (let sx = xStart; sx < xEnd; ) {
            const srcX = ((sx % gw) + gw) % gw;
            const chunk = Math.min(512, gw - srcX);
            ctx.drawImage(groundImg, srcX, gRow * gh + 48, chunk, gh - 52, sx, minTop + 12, chunk + 1, 740 - minTop);
            sx += Math.max(1, chunk);
          }
        }
        ctx.restore();

        // Stroke clean, continuous walkable top crust following the exact contour!
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(firstSeg.startX, firstSeg.y);
        for (const s of land.segs) {
          const y0 = s.y;
          const y1 = s.yEnd != null ? s.yEnd : s.y;
          ctx.lineTo(s.startX, y0);
          ctx.lineTo(s.endX, y1);
        }
        // Dark ink outer edge
        ctx.strokeStyle = pal.ink;
        ctx.lineWidth = 18;
        ctx.stroke();
        // Thick biome crust (snow / grass / steel / sandstone)
        ctx.strokeStyle = pal.top;
        ctx.lineWidth = 12;
        ctx.stroke();
        // Crisp top highlight rim
        ctx.strokeStyle = pal.rim;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      // Bridges spanning chasms
      const bridgesImg = assets.get(assets.atlas.backgrounds.terrain_bridges);
      for (const br of this.bridges) {
        if (br.x + br.w < viewLeft || br.x > viewRight) continue;
        if (bridgesImg) {
          const bw = Math.round(bridgesImg.naturalWidth / 4);
          const bh = bridgesImg.naturalHeight;
          ctx.drawImage(bridgesImg, br.bridgeIdx * bw, 0, bw, bh, br.x - 8, br.y - 6, br.w + 16, 112);
        }
      }

      const platImg = assets.get(assets.atlas.backgrounds.platforms);
      const platExtraImg = assets.get(assets.atlas.backgrounds.platforms_extra);
      const styleToSheet = {
        ice: { img: platImg, idx: 0 },
        snow: { img: platImg, idx: 0 },
        ship: { img: platImg, idx: 1 },
        stone: { img: platImg, idx: 2 },
        jade: { img: platImg, idx: 3 },
        crystal: { img: platExtraImg || platImg, idx: platExtraImg ? 0 : 3 },
        desert: { img: platExtraImg || platImg, idx: platExtraImg ? 1 : 2 },
        boiling: { img: platExtraImg || platImg, idx: platExtraImg ? 2 : 1 },
        air_west: { img: platExtraImg || platImg, idx: platExtraImg ? 3 : 2 },
      };
      for (const plat of this.platforms) {
        if (plat.isBridge || plat.isEarthPillar) continue;
        if (plat.x + plat.w < viewLeft || plat.x > viewRight) continue;
        const entry = styleToSheet[plat.style] || styleToSheet.ice;
        if (entry.img) {
          const pcw = Math.round(entry.img.naturalWidth / 4);
          const pch = entry.img.naturalHeight;
          const drawH = Math.round(plat.w * (pch / pcw));
          ctx.drawImage(entry.img, entry.idx * pcw, 0, pcw, pch, plat.x - 10, plat.y - 6, plat.w + 20, Math.min(118, drawH + 16));
        }
      }

      // Interactive Bending Terrain (Earth Nodes, Raised Pillars, Rock Walls, Air Updrafts)
      const interImg = assets.get(assets.atlas.backgrounds.terrain_interactive);
      if (interImg) {
        const ic = interImg.naturalHeight;
        for (const node of this.interactiveNodes) {
          if (node.x < viewLeft - 120 || node.x > viewRight + 120) continue;
          if (node.type === "earth_node") {
            if (!node.raised) {
              ctx.drawImage(interImg, 0 * ic, 0, ic, ic, node.x - 64, node.y - 66, 128, 72);
            } else {
              ctx.drawImage(interImg, 1 * ic, 0, ic, ic, node.x - 58, node.y - 128, 116, 134);
            }
          } else if (node.type === "earth_rock_wall" && !node.broken) {
            ctx.drawImage(interImg, 2 * ic, 0, ic, ic, node.x - 74, node.y - 118, 148, 124);
          } else if (node.type === "air_updraft") {
            const bob = Math.sin(Date.now() * 0.008) * 5;
            ctx.drawImage(interImg, 3 * ic, 0, ic, ic, node.x - 54, node.y - 134 + bob, 108, 140);
          }
        }
      }

      for (const s of this.signs) {
        if (s.x < viewLeft - 220 || s.x > viewRight + 220) continue;
        ctx.save();
        ctx.fillStyle = "rgba(8, 15, 32, 0.84)";
        const signImg = assets.get(assets.atlas.ui.signpost_card);
        if (signImg) {
          ctx.drawImage(signImg, s.x - 255, s.y - 78, 510, 78);
          ctx.fillStyle = "rgba(6, 16, 22, 0.56)";
          ctx.beginPath();
          ctx.roundRect(s.x - 220, s.y - 62, 440, 46, 6);
          ctx.fill();
        } else {
          ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
          ctx.strokeStyle = "rgba(56, 189, 248, 0.8)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(s.x - 255, s.y - 54, 510, 52, 9);
          ctx.fill();
          ctx.stroke();
        }
        ctx.textAlign = "center";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#060d18";
        ctx.fillStyle = "#67e8f9";
        ctx.font = "800 13px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.strokeText(s.title, s.x, s.y - 43, 420);
        ctx.fillText(s.title, s.x, s.y - 43, 420);
        ctx.fillStyle = "#f8fafc";
        ctx.font = "600 12.5px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.strokeText(s.desc, s.x, s.y - 23, 420);
        ctx.fillText(s.desc, s.x, s.y - 23, 420);
        ctx.restore();
      }

      // Dramatic Ocean Spirit (Koizilla) cameo silhouette behind Northern Water Tribe Boss fight!
      if (this.meta.id === 3 && this.activeEncounter && this.activeEncounter.isBossArena) {
        const kz = assets.get(assets.atlas.ui.koizilla);
        if (kz) {
          ctx.save();
          ctx.globalAlpha = 0.24 + Math.sin(Date.now() * 0.0025) * 0.08;
          const kx = camera.x + 120;
          ctx.drawImage(kz, kx, 80, 680, 420);
          ctx.restore();
        }
      }

      // Friendly story NPCs placed at start / shrine overlooks (calm stance, frame 0)
      for (const npc of this.npcs) {
        if (npc.x < viewLeft - 100 || npc.x > viewRight + 100) continue;
        assets.drawSprite(ctx, npc.sprite, npc.anim || "idle", 0, npc.x, npc.y, npc.facing || 1, 0.88, 1.0, false);
        ctx.save();
        ctx.textAlign = "center";
        ctx.font = "800 12px 'Be Vietnam Pro', -apple-system, sans-serif";
        ctx.lineWidth = 3;
        ctx.strokeStyle = "#060d18";
        ctx.fillStyle = "#67e8f9";
        ctx.strokeText(npc.name, npc.x, npc.y - 118);
        ctx.fillText(npc.name, npc.x, npc.y - 118);
        ctx.restore();
      }

      const propsImg = assets.get(assets.atlas.backgrounds.props);
      for (const sh of this.shrines) {
        if (sh.x < viewLeft || sh.x > viewRight) continue;
        if (propsImg) {
          const pc = propsImg.naturalHeight;
          ctx.drawImage(propsImg, 1 * pc, 0, pc, pc, sh.x - 62, sh.y - 122, 124, 124);
        }
      }
      for (const p of this.props) {
        if (p.broken || p.x < viewLeft || p.x > viewRight) continue;
        if (propsImg) {
          const pc = propsImg.naturalHeight;
          ctx.drawImage(propsImg, 0 * pc, 0, pc, pc, p.x - 28, p.y - 54, 56, 56);
        }
      }
      for (const pk of this.pickups) {
        const bob = Math.sin(pk.phase) * 6;
        if (propsImg) {
          const pc = propsImg.naturalHeight;
          const idx = pk.kind === "heal" ? 2 : 3;
          ctx.drawImage(propsImg, idx * pc, 0, pc, pc, pk.x - 32, pk.y - 62 + bob, 64, 64);
        } else if (pk.kind === "heal" && tilesImg) {
          const tc = Math.round(tilesImg.naturalHeight || 64);
          ctx.drawImage(tilesImg, 5 * tc, 0, tc, tc, pk.x - 32, pk.y - 62 + bob, 64, 64);
        }
      }
      if (this.activeLock) {
        [this.activeLock.minX + 10, this.activeLock.maxX - 10].forEach((bx) => {
          const grad = ctx.createLinearGradient(bx - 14, 0, bx + 14, 0);
          grad.addColorStop(0, "rgba(239, 68, 68, 0)");
          grad.addColorStop(0.5, this.meta.bookId === 3 ? "rgba(125, 211, 252, 0.65)" : this.meta.bookId === 1 ? "rgba(163, 230, 53, 0.65)" : "rgba(249, 115, 22, 0.65)");
          grad.addColorStop(1, "rgba(239, 68, 68, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(bx - 14, 120, 28, 520);
        });
      }
    }
  }

  window.BOOKS_META = BOOKS_META;
  window.STAGES_META = STAGES_META;
  window.STORY_SCRIPTS = STORY_SCRIPTS;
  window.Stage1World = StageWorld;
})();