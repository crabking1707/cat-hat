// ===== ITEMS CATALOG (HOME SHOP + 3 SPECIALIZED CITY STORES), EFFECTS & BAG =====
// store tags:
//   'clinic'  -> Phòng khám Thú y & Y tế (thuốc, sơ cứu, vitamin, bồi bổ sức khoẻ)
//   'clothes' -> Cửa hàng Quần áo & Phụ kiện (trang phục mèo, khăn len, áo mưa, mũ cói, nơ, lược chải)
//   'mart'    -> Siêu thị Mini (đồ ăn, thức uống, đồ ăn mèo, đồ chơi tiện lợi, nhu yếu phẩm)

const ITEMS = [
  // --- Thực phẩm & Đồ ăn mèo (Siêu thị mini + Home Shop) ---
  { id: 'fish', n: 'Cá tươi', p: 12, t: ['cat', 'food'], shops: ['mart'], tag: 'Cho mèo · Đồ ăn', img: 'i_fish', d: 'Cá vừa bắt về, thơm lừng, mèo nào cũng mê!', e: ['+10 độ no', '−5 sức khoẻ', '+5 niềm vui'] },
  { id: 'apple', n: 'Táo chín', p: 5, t: ['food'], shops: ['mart'], tag: 'Cho người · Đồ ăn', img: 'i_apple', d: 'Táo đỏ mọng, ăn một quả là tỉnh cả người.', e: ['+5 độ no', '+1 sức khoẻ'] },
  { id: 'bread', n: 'Bánh mì', p: 10, t: ['food'], shops: ['mart'], tag: 'Cho người · Đồ ăn', img: 'i_bread', d: 'Ổ bánh mì nóng giòn, no bụng mà vẫn rẻ.', e: ['+10 độ no', '+2 sức khoẻ'] },
  { id: 'food', n: 'Thức ăn mèo', p: 10, t: ['cat', 'food'], shops: ['mart'], tag: 'Cho mèo · Đồ ăn', img: 'i_food', d: 'Giúp mèo của bạn khỏe mạnh và vui vẻ hơn!', e: ['+6 độ no', '+1 sức khoẻ', '+1 niềm vui'] },
  { id: 'prem', n: 'Thức ăn mèo cao cấp', p: 25, t: ['cat', 'food'], shops: ['mart'], tag: 'Cho mèo · Đồ ăn', img: 'i_prem', d: 'Hạt cao cấp thơm ngon, bé mèo ăn là liếm sạch bát.', e: ['+8 độ no', '+3 sức khoẻ', '+2 niềm vui'] },
  { id: 'tuna', n: 'Pate cá ngừ', p: 18, t: ['cat', 'food'], shops: ['mart'], tag: 'Cho mèo · Đồ ăn', img: 'i_tuna', d: 'Hộp pate cá ngừ thơm lừng, mèo nghe tiếng mở nắp là chạy tới ngay.', e: ['+12 độ no', '+2 sức khoẻ', '+3 niềm vui'] },
  { id: 'catmilk', n: 'Sữa cho mèo', p: 14, t: ['cat', 'food'], shops: ['mart'], tag: 'Cho mèo · Đồ ăn', img: 'i_catmilk', d: 'Sữa dịu nhẹ không đường, liếm sạch bát là bé mèo vui cả ngày.', e: ['+6 độ no', '+4 sức khoẻ', '+2 niềm vui'] },
  { id: 'treat', n: 'Bánh thưởng cá', p: 9, t: ['cat', 'food'], shops: ['mart'], tag: 'Cho mèo · Đồ ăn', img: 'i_treat', d: 'Bánh giòn hình chú cá — phần thưởng nhỏ khi mèo ngoan.', e: ['+4 độ no', '+6 niềm vui'] },
  { id: 'energy', n: 'Nước tăng lực', p: 35, t: ['food'], shops: ['mart'], tag: 'Cho người · Thức uống', img: 'i_energy', d: 'Lon tăng lực lạnh buốt, no bụng nhanh nhưng uống nhiều là hại người đấy.', e: ['+45 độ no', '−10 sức khoẻ'] },
  { id: 'hamburger', n: 'Hamburger', p: 22, t: ['food'], shops: ['mart'], tag: 'Cho người · Đồ ăn', img: 'i_hamburger', d: 'Bánh kẹp thịt bò nóng hổi, phô mai tan chảy. Ăn một cái là no căng bụng!', e: ['+25 độ no', '+3 sức khoẻ'] },
  { id: 'pho', n: 'Tô phở bò', p: 28, t: ['food'], shops: ['mart'], tag: 'Cho người · Đồ ăn', img: 'i_pho', d: 'Nước dùng ngọt thanh, bánh phở mềm, thịt bò chín tái. Ấm bụng cả buổi sáng.', e: ['+30 độ no', '+5 sức khoẻ'] },
  { id: 'rice', n: 'Cơm nắm', p: 8, t: ['food'], shops: ['mart'], tag: 'Cho người · Đồ ăn', img: 'i_rice', d: 'Nắm cơm tam giác gói rong biển, gọn nhẹ, mang theo đi dạo rất tiện.', e: ['+8 độ no', '+1 sức khoẻ'] },
  { id: 'bento', n: 'Hộp cơm bento', p: 55, t: ['food'], shops: ['mart'], tag: 'Cho người · Đồ ăn', img: 'i_bento', d: 'Cơm, trứng cuộn, xúc xích và rau xanh — đủ chất cho cả buổi đi dạo dài.', e: ['+35 độ no', '+4 sức khoẻ'] },
  { id: 'cake', n: 'Bánh kem dâu', p: 30, t: ['food'], shops: ['mart'], tag: 'Cho người · Đồ ăn', img: 'i_cake', d: 'Bánh bông lan mềm, kem tươi và một quả dâu đỏ mọng trên đỉnh.', e: ['+20 độ no', '+4 sức khoẻ'] },
  { id: 'icecream', n: 'Kem ốc quế', p: 10, t: ['food'], shops: ['mart'], tag: 'Cho người · Đồ ăn', img: 'i_icecream', d: 'Kem dâu và vani mát lạnh, giải nhiệt cực đã ngày nắng.', e: ['+6 độ no', '+2 sức khoẻ'] },
  { id: 'milk', n: 'Hộp sữa tươi', p: 12, t: ['food'], shops: ['mart'], tag: 'Cho người · Đồ uống', img: 'i_milk', d: 'Sữa tươi mát lạnh, bổ sung canxi cho xương chắc khoẻ.', e: ['+6 độ no', '+4 sức khoẻ'] },

  // --- Đồ chơi & Dụng cụ tiện ích (Siêu thị mini + Home Shop) ---
  { id: 'yarn', n: 'Bóng len', p: 75, t: ['cat', 'toy', 'item'], shops: ['mart'], tag: 'Cho mèo · Đồ chơi', img: 'i_yarn', d: 'Lăn đi lăn lại cả ngày, mèo chơi mãi không chán.', e: ['+12 niềm vui, +2 sức khoẻ trong 1 ngày', 'Dùng 1 lần mỗi ngày, hồi lại lúc 00:00'] },
  { id: 'mouse', n: 'Chuột bông', p: 90, t: ['cat', 'toy'], shops: ['mart'], use: 'cat', tag: 'Cho mèo · Đồ chơi', img: 'i_mouse', d: 'Chú chuột bông có đuôi dài, mèo vồ hoài không chán.', e: ['+6 niềm vui, +1 sức khoẻ', 'Độ bền 8 lần dùng', 'Tối đa 3 lần mỗi ngày trong game'] },
  { id: 'wand', n: 'Cần câu lông vũ', p: 60, t: ['cat', 'toy'], shops: ['mart'], use: 'cat', tag: 'Cho mèo · Đồ chơi', img: 'i_wand', d: 'Lắc nhẹ chùm lông sặc sỡ, mèo nhảy cao hết cỡ.', e: ['+9 niềm vui', 'Độ bền 6 lần dùng', 'Tối đa 3 lần mỗi ngày trong game'] },
  { id: 'dumb', n: 'Tạ nhẹ', p: 120, t: ['item'], shops: ['mart'], tag: 'Cho người · Vật phẩm', img: 'i_dumb', d: 'Tập đều mỗi ngày, cơ thể ngày một dẻo dai hơn.', e: ['+5 giới hạn độ no', '+2 giới hạn sức khoẻ', 'Độ bền 3 lần dùng', 'Tối đa 2 lần mỗi ngày trong game', 'Chỉ sở hữu 1 cái'], one: 1 },
  { id: 'leash', n: 'Dây xích mèo', p: 1000, t: ['cat', 'item'], shops: ['mart'], tag: 'Cho mèo · Vật phẩm', img: 'i_leash', d: 'Đưa mèo cưng ra phố ngắm nắng, khám phá các khu vực!', e: ['Vật phẩm vĩnh viễn', 'Mở khoá nút "Đi dạo" cạnh nút Ngủ', 'Chỉ sở hữu 1 cái'], one: 1 },
  { id: 'whistle', n: 'Còi xua chó dữ', p: 48, t: ['item'], shops: ['mart'], use: 'self', tag: 'Đi dạo · Bảo vệ', img: 'i_whistle', d: 'Còi âm tần đặc biệt của kiểm lâm, thổi một tiếng là chó dữ cụp đuôi bỏ chạy!', e: ['Tự động hoặc bấm thổi để xua chó dữ khi đi dạo', 'Tiêu hao 1 lần khi xua chó'] },

  // --- Y tế, Thuốc & Bồi bổ (CHỈ bán tại Phòng khám khi đi dạo + một phần ở Home Shop) ---
  { id: 'medkit', n: 'Hộp sơ cứu', p: 60, t: ['item'], shops: ['clinic'], use: 'self', tag: 'Phòng khám · Hồi sức khoẻ', img: 'i_medkit', d: 'Băng gạc, thuốc sát trùng, bông băng… rất cần khi bị thương lúc đi dạo.', e: ['+30 sức khoẻ cho bạn'] },
  { id: 'bandage', n: 'Băng cá nhân thảo dược', p: 24, t: ['item'], shops: ['clinic'], use: 'self', tag: 'Phòng khám · Sơ cứu nhẹ', img: 'i_bandage', d: 'Băng dán êm dịu thấm tinh chất thảo dược, xử lý vết trầy xước tức thì.', e: ['+14 sức khoẻ cho bạn'] },
  { id: 'coldmed', n: 'Viên sủi giữ ấm', p: 38, t: ['item'], shops: ['clinic'], use: 'self', tag: 'Phòng khám · Đề kháng', img: 'i_coldmed', d: 'Viên sủi cam thảo ấm nóng, xua tan cơn lạnh mùa đông và phục hồi thể lực.', e: ['+20 sức khoẻ, +6 độ no cho bạn'] },
  { id: 'herbal', n: 'Trà thảo mộc', p: 35, t: ['food'], shops: ['clinic'], tag: 'Phòng khám · Thảo dược', img: 'i_herbal', d: 'Trà thơm dịu từ các loại lá thảo mộc, uống vào thấy người nhẹ hẳn.', e: ['+5 độ no', '+15 sức khoẻ'] },
  { id: 'ginseng', n: 'Củ nhân sâm', p: 300, t: ['item'], shops: ['clinic'], use: 'self', tag: 'Phòng khám · Tăng giới hạn', img: 'i_ginseng', d: 'Củ nhân sâm quý, bồi bổ cơ thể lâu dài. Uống càng nhiều thể lực càng dẻo dai.', e: ['+10 giới hạn sức khoẻ', '+10 sức khoẻ', 'Tăng tối đa +100 giới hạn'] },
  { id: 'protein', n: 'Bột protein', p: 220, t: ['item'], shops: ['clinic'], use: 'self', tag: 'Phòng khám · Tăng giới hạn', img: 'i_protein', d: 'Pha một muỗng mỗi sáng, bụng chứa được nhiều năng lượng hơn hẳn.', e: ['+8 giới hạn độ no', '+8 độ no', 'Tăng tối đa +100 giới hạn'] },
  { id: 'catvit', n: 'Vitamin cho mèo', p: 70, t: ['cat', 'item'], shops: ['clinic'], use: 'cat', tag: 'Phòng khám · Thú y', img: 'i_catvit', d: 'Viên vitamin vị cá giúp mèo mau lại sức sau những chuyến đi dạo mệt nhoài.', e: ['+10 sức khoẻ cho mèo', '+2 niềm vui'] },
  { id: 'catsyrup', n: 'Siro đề kháng mèo', p: 110, t: ['cat', 'item'], shops: ['clinic'], use: 'cat', tag: 'Phòng khám · Thú y cao cấp', img: 'i_catsyrup', d: 'Siro ngọt dịu chuyên dụng tại Phòng khám thú y, hồi phục nhanh sức khoẻ cho mèo.', e: ['+25 sức khoẻ cho mèo', '+4 niềm vui'] },
  { id: 'catgel', n: 'Gel dinh dưỡng thú y', p: 85, t: ['cat', 'food'], shops: ['clinic'], tag: 'Phòng khám · Dinh dưỡng mèo', img: 'i_catgel', d: 'Tuýp gel giàu vitamin và khoáng chất, cứu đói và hồi sức tuyệt vời cho mèo.', e: ['+18 độ no', '+12 sức khoẻ', '+3 niềm vui'] },
  { id: 'catnip', n: 'Cỏ mèo trị liệu', p: 40, t: ['cat', 'item'], shops: ['clinic'], use: 'cat', tag: 'Phòng khám · Thư giãn mèo', img: 'i_catnip', d: 'Cỏ mèo hữu cơ giúp mèo xả stress, lăn lộn thích thú.', e: ['+15 niềm vui', 'Dùng tối đa 2 lần mỗi ngày trong game'] },

  // --- Trang phục & Phụ kiện làm đẹp (CHỈ bán tại Cửa hàng quần áo khi đi dạo + một phần ở Home Shop) ---
  { id: 'red', n: 'Vòng cổ đỏ', p: 200, t: ['cat', 'cos'], shops: ['clothes'], tag: 'Thời trang · Trang phục mèo', img: 'i_red', eqk: 'r', d: 'Vòng đỏ chấm bi cùng chiếc chuông leng keng, mèo diện lên là nổi bật liền.', e: ['Vật phẩm vĩnh viễn', 'Đổi diện mạo mèo sang vòng cổ đỏ'], one: 1 },
  { id: 'blue', n: 'Vòng cổ xanh', p: 200, t: ['cat', 'cos'], shops: ['clothes'], tag: 'Thời trang · Trang phục mèo', img: 'i_blue', eqk: 'b', d: 'Vòng xanh dịu mát kèm chuông nhỏ, đeo vào trông mèo thật lịch sự.', e: ['Vật phẩm vĩnh viễn', 'Đổi diện mạo mèo sang vòng cổ xanh'], one: 1 },
  { id: 'cape', n: 'Áo choàng ma cà rồng', p: 250, t: ['cat', 'cos'], shops: ['clothes'], tag: 'Thời trang · Trang phục mèo', img: 'i_cape', eqk: 'c', d: 'Tấm áo choàng đen viền vàng, khoác lên là mèo thành quý tộc bóng đêm.', e: ['Vật phẩm vĩnh viễn', 'Giữ ấm & chắn mưa tuyết khi đi dạo'], one: 1 },
  { id: 'halo', n: 'Vòng thiên thần', p: 400, t: ['cat', 'cos'], shops: ['clothes'], tag: 'Thời trang · Trang phục mèo', img: 'i_halo', eqk: 'h', d: 'Vòng sáng vàng lơ lửng trên đầu, mèo nhà bạn bỗng hoá thiên thần nhỏ.', e: ['Vật phẩm vĩnh viễn', 'Tăng thiện cảm ban đầu khi gặp mèo hoang'], one: 1 },
  { id: 'scarf', n: 'Khăn choàng len đỏ', p: 180, t: ['cat', 'cos'], shops: ['clothes'], tag: 'Cửa hàng quần áo · Mùa đông', img: 'i_scarf', eqk: 's', d: 'Chiếc khăn len đan tay ấm áp, mèo quấn vào chẳng ngại gió thu hay tuyết đông!', e: ['Vật phẩm vĩnh viễn', 'Chống lạnh hoàn toàn mùa Đông & Gió thu', 'Hiển thị trực tiếp trên mèo khi đi dạo'], one: 1 },
  { id: 'raincoat', n: 'Áo mưa vàng nhỏ', p: 210, t: ['cat', 'cos'], shops: ['clothes'], tag: 'Cửa hàng quần áo · Chống mưa', img: 'i_raincoat', eqk: 'y', d: 'Áo mưa vàng tươi xinh xắn vừa khít lưng mèo, đi dưới mưa không lo ướt lông!', e: ['Vật phẩm vĩnh viễn', 'Chống ướt & +2 vui khi đi dạo trời mưa', 'Hiển thị trực tiếp trên mèo khi đi dạo'], one: 1 },
  { id: 'strawhat', n: 'Mũ cói đi biển', p: 165, t: ['cat', 'cos'], shops: ['clothes'], tag: 'Cửa hàng quần áo · Mùa hè', img: 'i_strawhat', eqk: 'w', d: 'Chiếc mũ cói thắt ruy băng đỏ cực hợp cho những buổi dạo biển nắng vàng.', e: ['Vật phẩm vĩnh viễn', 'Chống nắng gắt mùa Hè cho mèo khi đi dạo'], one: 1 },
  { id: 'bow', n: 'Nơ hồng chuông vàng', p: 150, t: ['cat', 'cos'], shops: ['clothes'], tag: 'Cửa hàng quần áo · Phụ kiện', img: 'i_bow', eqk: 'p', d: 'Chiếc nơ lụa hồng đính chuông nhỏ xinh, ai nhìn thấy mèo cũng muốn khen!', e: ['Vật phẩm vĩnh viễn', '+15% tiền thưởng khi chơi mini-game với NPC'], one: 1 },
  { id: 'brush', n: 'Lược chải lông', p: 120, t: ['cat', 'item'], shops: ['clothes'], tag: 'Chăm sóc làm đẹp · Mèo', img: 'i_brush', d: 'Chải nhẹ tay, bộ lông mượt và bé mèo gừ gừ thích thú.', e: ['+3 niềm vui mỗi lần dùng', 'Độ bền 10 lần dùng', 'Chỉ sở hữu 1 cái'], one: 1 },

  // --- Đặc sản & Phần thưởng từ NPC / Sự kiện Đi dạo (không bán ở Home Shop thường, nhận từ NPC hoặc bán lại giá tốt) ---
  { id: 'grilledsquid', n: 'Mực nướng biển', p: 36, t: ['food'], shops: [], special: 1, tag: 'Đặc sản Bãi biển · Đồ ăn', img: 'i_grilledsquid', d: 'Mực tươi nướng than hồng thơm phức từ quầy Đầu bếp Hải.', e: ['+28 độ no', '+6 sức khoẻ'] },
  { id: 'mushroomsoup', n: 'Súp nấm rừng', p: 34, t: ['food'], shops: [], special: 1, tag: 'Đặc sản Rừng thông · Đồ ăn', img: 'i_mushroomsoup', d: 'Bát súp nấm nóng hổi ngọt thanh do Cô Hái Nấm nấu.', e: ['+22 độ no', '+12 sức khoẻ'] },
  { id: 'ricecake', n: 'Bánh gạo mùa gặt', p: 20, t: ['food'], shops: [], special: 1, tag: 'Đặc sản Đồng lúa · Đồ ăn', img: 'i_ricecake', d: 'Bánh gạo dẻo thơm làm từ lúa mới của Bác Tư nông dân.', e: ['+18 độ no', '+5 sức khoẻ'] },
  { id: 'pearl', n: 'Ngọc trai ánh trăng', p: 120, t: ['item'], shops: [], special: 1, tag: 'Vật phẩm quý · Kỷ vật biển', img: 'i_pearl', d: 'Viên ngọc trai lấp lánh tìm thấy ở biển khơi. Thương nhân bí ẩn mua lại giá rất cao!', e: ['Bán cho Thương nhân được giá cao (85$)', 'Hoặc tặng mèo ngắm chơi (+10 niềm vui)'], use: 'cat' },
  { id: 'starlantern', n: 'Đèn lồng sao nhỏ', p: 90, t: ['cat', 'item'], shops: [], special: 1, tag: 'Kỷ vật Phố Đèn Lồng', img: 'i_starlantern', d: 'Chiếc đèn giấy hình ngôi sao phát sáng ấm áp khiến bé mèo mê mẩn.', e: ['+14 niềm vui, +5 sức khoẻ cho mèo'], use: 'cat' }
];

const EF = {
  energy: { F: 45, H: -10 }, fish: { F: 10, H: -5, J: 5 }, food: { F: 6, H: 1, J: 1 }, prem: { F: 8, H: 3, J: 2 },
  apple: { F: 5, H: 1 }, bread: { F: 10, H: 2 }, hamburger: { F: 25, H: 3 }, pho: { F: 30, H: 5 },
  rice: { F: 8, H: 1 }, bento: { F: 35, H: 4 }, cake: { F: 20, H: 4 }, icecream: { F: 6, H: 2 },
  milk: { F: 6, H: 4 }, herbal: { F: 5, H: 15 }, medkit: { H: 30 }, bandage: { H: 14 }, coldmed: { H: 20, F: 6 },
  ginseng: { H: 10, bH: 10 }, protein: { F: 8, bF: 8 },
  tuna: { F: 12, H: 2, J: 3 }, catmilk: { F: 6, H: 4, J: 2 }, treat: { F: 4, J: 6 },
  catvit: { H: 10, J: 2 }, catsyrup: { H: 25, J: 4 }, catgel: { F: 18, H: 12, J: 3 },
  catnip: { J: 15, lim: 2 }, mouse: { J: 6, H: 1, dur: 8, lim: 3 }, wand: { J: 9, dur: 6, lim: 3 },
  grilledsquid: { F: 28, H: 6 }, mushroomsoup: { F: 22, H: 12 }, ricecake: { F: 18, H: 5 },
  pearl: { J: 10 }, starlantern: { J: 14, H: 5 }
};
const BCAP = 100;

function price(i) {
  let m = 1;
  if (i.t.includes('food') && isSun()) m *= 0.9;
  if ((i.id === 'fish' || i.id === 'tuna') && typeof evOn === 'function' && evOn('fish')) m *= 0.75;
  return m === 1 ? i.p : Math.max(1, Math.round(i.p * m - 0.0001));
}

// Equipment slots:
// - Head: 'h' (halo) or 'w' (strawhat)
// - Coat/Back: 'c' (vampire cape), 's' (winter scarf), 'y' (yellow raincoat)
// - Neck: 'r' (red collar), 'b' (blue collar), 'p' (pink bow)
const eqOn = s => (st.eq || '').includes(s.eqk);
function toggleEq(k) {
  const cur = st.eq || '';
  if (cur.includes(k)) {
    st.eq = cur.replace(k, '');
    return;
  }
  let s = cur;
  if (['h', 'w'].includes(k)) s = s.replace(/[hw]/g, '');
  else if (['c', 's', 'y'].includes(k)) s = s.replace(/[csy]/g, '');
  else if (['r', 'b', 'p'].includes(k)) s = s.replace(/[rbp]/g, '');
  st.eq = s + k;
}

const CPOS = {
  b: [9.81, 19.0, 23.41, 71.18], r: [9.77, 18.97, 23.51, 71.09],
  cr: [-0.9, 18.97, 44.74, 71.88], cb: [-0.79, 19.08, 44.54, 71.79], c: [-0.69, 19.23, 44.25, 71.01],
  hc: [-1.16, 12.94, 45.24, 76.48], hcr: [-1.1, 11.91, 45.09, 77.6], hcb: [-0.7, 14.47, 44.44, 75.87],
  hb: [8.16, 12.47, 29.41, 75.26], hr: [9.49, 12.72, 23.96, 76.56], h: [9.71, 9.45, 24.9, 11.72]
};

function cOv() {
  const raw = (visiting ? visiting.p.eq : st.eq) || '';
  // Map classic combo keys (h, c, r, b) for the home cat portrait screen
  const classic = (raw.includes('h') ? 'h' : '') + (raw.includes('c') ? 'c' : '') + (raw.includes('r') ? 'r' : raw.includes('b') ? 'b' : '');
  const c = $('cCol');
  if (!c) return;
  if (classic && CPOS[classic]) {
    const p = CPOS[classic];
    c.src = ui('cat_' + classic);
    c.style.cssText = `left:${p[0]}%;top:${p[1]}%;width:${p[2]}%;height:${p[3]}%`;
    c.hidden = false;
  } else {
    c.hidden = true;
  }
}

// Home Shop (excludes special NPC-only items so rewards stay unique, while city stores specialize!)
const TABS = [['all', 'Tất cả', '🐾'], ['cat', 'Mèo', '🐱'], ['food', 'Thức ăn', '🍖'], ['toy', 'Đồ chơi', '⚽'], ['cos', 'Trang phục', '👕'], ['item', 'Vật phẩm', '📦']];
const TT = [22.7, 31, 39.2, 47.6, 56.2, 64.7];
let tab = 'all', sel = null, pg = 0, qty = 1;

function renderShop() {
  const base = ITEMS.filter(i => !i.special);
  const L = base.filter(i => tab === 'all' || i.t.includes(tab));
  const np = Math.max(1, Math.ceil(L.length / 9));
  pg = Math.min(pg, np - 1);
  const P = L.slice(pg * 9, pg * 9 + 9);
  if (!sel || !P.includes(sel)) sel = P[0] || null;
  $('sTabs').innerHTML = TABS.map(([k, n, e], i) => `<button class="tb${k === tab ? ' on' : ''}" data-k="${k}" style="top:${TT[i]}%">${e} ${n}</button>`).join('');
  $('sGrid').innerHTML = P.map(i => `<button class="card${i === sel ? ' on' : ''}" data-i="${i.id}"><img src="${ic(i.img)}" alt=""><span>${i.n}</span><em><b>$</b>${price(i) !== i.p ? `<s>${i.p}</s> ` : ''}${price(i)}</em></button>`).join('') || '<p class="emp">Chưa có hàng</p>';
  $('sPg').textContent = (pg + 1) + ' / ' + np;
  $('sMoney').textContent = money;
  $('sDisc').hidden = !isSun();
  const s = sel;
  $('sDet').hidden = $('sQty').hidden = $('sBuy').hidden = !s;
  if (!s) return;
  if (s.one) qty = 1;
  const c = price(s) * qty, own = s.one && inv[s.id], b = $('sBuy');
  $('sDet').innerHTML = `<img src="${ic(s.img)}" alt=""><h3>${s.n}</h3><small>${s.tag}</small><p>${s.d}</p><ul>${s.e.map(x => `<li>${x}</li>`).join('')}</ul>`;
  $('sDet').scrollTop = 0;
  fixScroll($('sDet'));
  $('qv').textContent = qty;
  b.disabled = !!own || money < c;
  b.innerHTML = own ? 'Đã sở hữu' : money < c ? `Không đủ tiền<small>$ ${c}</small>` : `Mua<small>$ ${c}</small>`;
}

// Bag UI & Item Usage
let bagMode = 'self', btab = 'all', bpg = 0, bsel = null, bq = 1;
const CATS = [['all', 'Tất cả', '🐾'], ['food', 'Thức ăn', '🍖'], ['toy', 'Đồ chơi', '⚽'], ['cos', 'Trang phục', '👕'], ['item', 'Vật phẩm', '📦']];
const BT = [9.8, 20.4, 32.7, 43.9, 54];

const canUse = i => {
  if (i.id === 'leash') return state !== 'walk';
  if (i.id === 'whistle') return state === 'walk' && window.WK && window.WK.dog && window.WK.dog.st === 'chase';
  if (i.use) return bagMode === i.use;
  if (i.t.includes('food')) return (bagMode === 'cat') === i.t.includes('cat');
  return ((bagMode === 'cat' && (i.id === 'brush' || i.id === 'yarn' || i.t.includes('cos'))) || (bagMode === 'self' && i.id === 'dumb'));
};

function openBag(m) {
  bagMode = m; btab = 'all'; bpg = 0; bsel = null;
  $('bag').hidden = false;
  renderBag();
}
const closeBag = () => { $('bag').hidden = true; };

function renderBag() {
  const base = ITEMS.filter(i => (inv[i.id] || 0) > 0 && (bagMode === 'self' || i.t.includes('cat')));
  const L = base.filter(i => btab === 'all' || i.t.includes(btab));
  const np = Math.max(1, Math.ceil(L.length / 6));
  bpg = Math.min(bpg, np - 1);
  const P = L.slice(bpg * 6, bpg * 6 + 6);
  if (bsel && !(inv[bsel.id] > 0)) bsel = null;
  $('bTabs').innerHTML = CATS.map(([k, n, e], i) => `<button class="bt${k === btab ? ' on' : ''}" data-k="${k}" style="top:${BT[i]}%">${e} ${n}</button>`).join('');
  $('bGrid').innerHTML = P.map(i => `<button class="bc${bsel && bsel.id === i.id ? ' on' : ''}" data-i="${i.id}"><img src="${ic(i.img)}" alt=""><span>${i.n} x${inv[i.id]}</span></button>`).join('');
  $('bPg').textContent = (bpg + 1) + ' / ' + np;
  const s = bsel;
  $('bPop').hidden = !s;
  if (!s) return;
  const u = canUse(s), food = s.t.includes('food');
  bq = Math.max(1, Math.min(bq, inv[s.id]));
  const note = s.id === 'leash' ? 'Đang đi dạo rồi'
    : s.id === 'whistle' ? 'Dùng khi có chó dữ đuổi'
    : bagMode === 'self' && s.t.includes('cat') ? 'Mở túi mèo để dùng'
    : 'Không dùng được ở đây';
  $('bPop').innerHTML = `<button class="pb xb" id="bpx" style="position:absolute;right:2cqw;top:2cqw;width:6cqw;height:6cqw;padding:0;font-size:3.5cqw">✕</button>` +
    `<div class="bpi"><img src="${ic(s.img)}" alt=""><h3>${s.n}</h3><small>${s.tag}</small><p>${s.d}</p><ul>${s.e.map(x => `<li>${x}</li>`).join('')}</ul>` +
    `${EF[s.id] && EF[s.id].dur ? `<small>Độ bền còn ${(st.du || {})[s.id] || EF[s.id].dur}/${EF[s.id].dur}</small>` : ''}` +
    `${s.id === 'brush' ? `<small>Độ bền còn ${st.brush || 10}/10</small>` : ''}` +
    `${s.id === 'dumb' ? `<small>Độ bền còn ${st.dbl || 3}/3 · hôm nay ${st.dbD === dayCount() ? st.dbN || 0 : 0}/2 lần</small>` : ''}</div>` +
    `<div class="bpf">${u && food ? `<div class="bq"><button class="pb" id="bqm" type="button">−</button><b>${bq}</b><button class="pb" id="bqp" type="button">+</button></div>` : ''}` +
    `<button class="pb" id="bUse" type="button"${u ? '' : ' disabled'}>${u ? (s.id === 'leash' ? 'Đi dạo' : s.eqk && eqOn(s) ? 'Tháo ra' : 'Sử dụng') : note}</button></div>`;
  fixScroll($('bPop').querySelector('.bpi'));
}

function useItem() {
  const i = bsel;
  if (!i || !canUse(i)) return;
  if (i.id === 'leash') { closeBag(); if (typeof openWalk === 'function') openWalk(); return; }
  if (i.id === 'whistle') {
    closeBag();
    if (typeof useDogWhistle === 'function') useDogWhistle();
    return;
  }
  if (i.eqk) {
    toggleEq(i.eqk);
    toast(eqOn(i) ? 'Đã mặc/đeo cho mèo: ' + i.n : 'Đã tháo ' + i.n);
    cOv();
    if (window.WK && typeof refreshWalkCatOutfit === 'function') refreshWalkCatOutfit();
    renderBag();
    save();
    return;
  }
  if (i.id === 'dumb') {
    const d = dayCount();
    if (st.dbD !== d) { st.dbD = d; st.dbN = 0; }
    if (st.dbN >= 2) return toast('Hôm nay đã tập đủ 2 lần rồi');
    st.dbN++; st.dbl = (st.dbl || 3) - 1;
    st.bF = (st.bF || 0) + 5; st.bH = (st.bH || 0) + 2;
    hunger += 5; health += 2;
    if (st.dbl <= 0) { inv.dumb = 0; st.dbl = 0; }
    renderHud(); renderBag(); save();
    return toast('Tập tạ: giới hạn độ no +5, sức khoẻ +2');
  }
  if (i.id === 'brush') {
    st.brush = (st.brush || 10) - 1;
    cJ = cl(cJ + 3);
    if (st.brush <= 0) { inv.brush = 0; st.brush = 0; }
    toast('+3 niềm vui');
  } else if (i.id === 'yarn') {
    if (st.yarnDay === dayCount()) return toast('Hôm nay mèo đã chơi bóng len, đợi 00:00 nhé');
    st.yarnDay = dayCount();
    cJ = cl(cJ + 12); cH = cl(cH + 2);
    toast('+12 niềm vui, +2 sức khoẻ');
  } else {
    const e = EF[i.id] || {};
    const single = !!(e.dur || e.lim);
    const n = single ? 1 : Math.min(bq, inv[i.id]);
    const cat = i.use ? i.use === 'cat' : i.t.includes('cat');
    if (e.lim) {
      const d = dayCount();
      st.lm = st.lm || {};
      const r = st.lm[i.id] || { d: -1, n: 0 };
      if (r.d !== d) { r.d = d; r.n = 0; }
      if (r.n >= e.lim) return toast('Hôm nay đã dùng đủ ' + e.lim + ' lần rồi');
      r.n++; st.lm[i.id] = r;
    }
    if ((e.bF && (st.bF || 0) >= BCAP) || (e.bH && (st.bH || 0) >= BCAP)) return toast('Giới hạn đã đạt mức tối đa');
    for (let k = 0; k < n; k++) {
      if (cat) {
        cF = cl(cF + (e.F || 0));
        cH = cl(cH + (e.H || 0));
        cJ = cl(cJ + (e.J || 0));
      } else {
        if (e.bF) st.bF = Math.min(BCAP, (st.bF || 0) + e.bF);
        if (e.bH) st.bH = Math.min(BCAP, (st.bH || 0) + e.bH);
        hunger = clF(hunger + (e.F || 0));
        health = clH(health + (e.H || 0));
      }
    }
    if (e.dur) {
      st.du = st.du || {};
      st.du[i.id] = (st.du[i.id] || e.dur) - 1;
      if (st.du[i.id] <= 0) { inv[i.id]--; st.du[i.id] = e.dur; }
    } else {
      inv[i.id] -= n;
    }
    toast(e.dur || e.lim ? 'Đã dùng ' + i.n : 'Đã dùng ' + n + ' × ' + i.n);
  }
  renderHud();
  if (state === 'cat') renderCat();
  if (window.WK && typeof wHud === 'function') wHud(1);
  renderBag();
  save();
}

const itn = id => (ITEMS.find(i => i.id === id) || {}).n || (id === 'mystery' ? 'Hộp quà bí ẩn' : id);
