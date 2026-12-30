// ===== 2.5D CONNECTED WORLD GRAPH, PIXEL-ACCURATE COLLISION & 3 CITY BUILDINGS =====
// Uses 160x90 pixel-accurate bitmasks from walk-masks.js (isMaskWalkable, nearestWalkablePoint, findWalkPath).

const CITY_STORES = {
  clinic: {
    id: 'clinic',
    name: 'Phòng khám Thú y & Y tế',
    short: 'Phòng khám',
    icon: '🏥',
    themeCls: 'store-clinic',
    doorX: 34.8,
    doorY: 38.2,
    exitSpawn: [33.0, 41.5],
    keeperId: 'vet',
    keeperName: 'Bác sĩ Minh',
    keeperRole: 'Bác sĩ Y khoa & Thú y',
    greet: [
      'Chào hai bạn! Đi dạo nhớ giữ sức khoẻ nhé, Phòng khám luôn có đủ thuốc bổ và hộp sơ cứu.',
      'Bé mèo hôm nay trông lanh lợi lắm! Cần vitamin, siro đề kháng hay khám tổng quát cứ bảo tôi nhé.'
    ],
    interiorSpawn: [50.0, 84.0],
    interiorExit: [50.0, 90.0],
    counterPos: [34.0, 53.0],
    spots: [
      { id: 'exam_table', x: 55.5, y: 53.0, label: '⚖️ Bàn cân & khám mèo', act: 'exam_cat' },
      { id: 'herb_shelf', x: 47.0, y: 50.0, label: '🌿 Tủ thảo dược quý', act: 'herb_smell' }
    ],
    scenic: [
      { spr: 'npc_grandpa2', name: 'Bác Hùng', x: 36.5, y: 65.0, lines: ['Trà thảo mộc ở phòng khám này uống ấm bụng lắm cháu ạ.', 'Bác sĩ Minh mát tay lắm, mèo xóm này toàn khám ở đây.'] }
    ]
  },
  clothes: {
    id: 'clothes',
    name: 'Cửa hàng Quần áo & Phụ kiện',
    short: 'Cửa hàng quần áo',
    icon: '👗',
    themeCls: 'store-clothes',
    doorX: 76.2,
    doorY: 74.8,
    exitSpawn: [73.0, 77.5],
    keeperId: 'designer',
    keeperName: 'Nhà thiết kế Miu',
    keeperRole: 'Chủ tiệm Thời trang Thú cưng',
    greet: [
      'Ái chà, khách quý tới rồi! Tiệm mình chỉ chuyên thiết kế trang phục, khăn choàng, mũ cói và phụ kiện làm đẹp thôi nha!',
      'Mỗi mùa một phong cách: đông có khăn len ấm, mưa có áo mưa vàng, hè có mũ cói xinh xắn!'
    ],
    interiorSpawn: [50.0, 84.0],
    interiorExit: [50.0, 91.0],
    counterPos: [33.0, 53.0],
    spots: [
      { id: 'mannequins', x: 55.0, y: 54.0, label: '🎀 Kệ mẫu thời trang mèo', act: 'look_fashion' },
      { id: 'mirror', x: 79.0, y: 60.0, label: '🪞 Gương soi toàn thân', act: 'look_mirror' }
    ],
    scenic: [
      { spr: 'npc_lady', name: 'Chị Thảo', x: 38.0, y: 68.0, lines: ['Chiếc khăn len đỏ kia mà quấn cho mèo ngày đông thì cưng xỉu!', 'Mình đang phân vân giữa nơ hồng chuông vàng với mũ cói đi biển...'] }
    ]
  },
  mart: {
    id: 'mart',
    name: 'Siêu thị Mini Tiện Lợi',
    short: 'Siêu thị mini',
    icon: '🛒',
    themeCls: 'store-mart',
    doorX: 65.2,
    doorY: 30.2,
    exitSpawn: [67.5, 33.5],
    keeperId: 'clerk',
    keeperName: 'Cô chủ Hạnh',
    keeperRole: 'Quản lý Siêu thị Mini',
    greet: [
      'Xin chào! Siêu thị mini có đủ cơm nắm, bánh mì, phở nóng, kem mát, đồ ăn và đồ chơi cho bé mèo đây!',
      'Đi dạo đường xa nhớ mua sẵn đồ ăn bỏ túi và một chiếc còi xua chó dữ cho yên tâm nhé!'
    ],
    interiorSpawn: [50.0, 84.0],
    interiorExit: [50.0, 90.0],
    counterPos: [34.0, 53.0],
    spots: [
      { id: 'ice_freezer', x: 65.0, y: 43.0, label: '🍦 Tủ kem mát lạnh', act: 'look_freezer' },
      { id: 'pet_aisle', x: 63.0, y: 68.0, label: '🐾 Kệ đồ ăn & đồ chơi mèo', act: 'look_pet_shelf' }
    ],
    scenic: [
      { spr: 'npc_student', name: 'Bạn Nam', x: 49.0, y: 51.0, lines: ['Cơm nắm ở đây rẻ mà ngon, lần nào đi dạo mình cũng mua vài cái.', 'Chủ nhật đồ ăn còn được giảm giá 10% nữa đấy!'] }
    ]
  }
};

// 8 Connected Outdoor Areas (Always starts at 'city')
const WORLD_AREAS = {
  city: {
    id: 'city',
    name: 'Thành phố',
    icon: '🏙️',
    sub: 'Trung tâm nhộn nhịp · 3 Cửa hàng chuyên biệt',
    surface: 'road',
    mapPos: [42, 54],
    defaultSpawn: [45.0, 62.0],
    stores: ['clinic', 'mart', 'clothes'],
    exits: [
      { to: 'park',    x: 87.5, y: 92.5, label: '🏞️ Công viên',         spawnAtDest: [10.0, 8.5] },
      { to: 'beach',   x: 6.5,  y: 91.0, label: '🏖️ Bãi biển',          spawnAtDest: [60.5, 8.5] },
      { to: 'rice',    x: 6.5,  y: 23.0, label: '🌾 Cánh đồng lúa',     spawnAtDest: [12.5, 89.0] },
      { to: 'lantern', x: 91.5, y: 12.5, label: '🏮 Phố Cổ Đèn Lồng',   spawnAtDest: [11.0, 88.0] }
    ],
    hotspots: [
      { id: 'city_fountain', x: 47.5, y: 86.8, label: '⛲ Đài phun nước ước nguyện', kind: 'fountain' },
      { id: 'city_bus',      x: 23.0, y: 81.5, label: '🚌 Trạm xe buýt đi nhanh',    kind: 'bus' },
      { id: 'city_bench',    x: 42.5, y: 86.0, label: '🪑 Ghế gỗ quảng trường',      kind: 'bench' }
    ],
    funcNpcs: [
      { id: 'guitarist', x: 37.5, y: 70.5 },
      { id: 'vendor',    x: 51.5, y: 51.0 }
    ],
    pedRoutes: [
      { spr: 'ped_f1', name: 'Chị Mai đi dạo', pts: [[14, 84], [45, 56], [68, 35], [45, 56]], sp: 5.0, lines: ['Phố phường hôm nay tấp nập ghê!', 'Bé mèo nhà bạn ngoan quá, đi sát chân chủ luôn kìa.'] },
      { spr: 'ped_m1', name: 'Anh Hoàng công sở', pts: [[78, 84], [45, 56], [16, 31], [45, 56]], sp: 5.5, lines: ['Vừa ghé siêu thị mini mua ổ bánh mì nóng giòn!', 'Nghe tiếng đàn guitar ở quảng trường thấy yêu đời hẳn.'] },
      { spr: 'ped_f2', name: 'Bạn Linh mua sắm', pts: [[39, 89], [43, 86.5], [52, 86.5], [56, 89], [52, 86.5], [43, 86.5]], sp: 4.4, lines: ['Cửa hàng quần áo mới về mấy mẫu khăn choàng cho mèo xinh lắm!', 'Đi dạo quanh đài phun nước buổi chiều là thích nhất.'] }
    ],
    scenicNpcs: [
      { spr: 'npc_grandpa', name: 'Ông Bảy đọc báo', x: 53.0, y: 86.0, lines: ['Báo hôm nay viết thời tiết bốn mùa năm nay đẹp lắm.', 'Nhìn tụi nhỏ dắt mèo đi dạo làm ông nhớ hồi trẻ ghê.'] },
      { spr: 'npc_student', name: 'Cậu sinh viên Huy', x: 20.0, y: 83.5, lines: ['Đứng đợi xe buýt uống ngụm trà sữa mát lịm!', 'Bạn biết không, từ trạm xe buýt này đi tới khu nào cũng nhanh lắm.'] },
      { spr: 'npc_lady2',   name: 'Cô Hoa đi chợ', x: 61.5, y: 34.5, lines: ['Siêu thị mini tuy nhỏ mà món gì cho mèo cũng có.', 'Hương hoa đầu phố thoang thoảng dễ chịu thật.'] }
    ],
    straySpots: [[31.5, 56.0], [57.5, 68.0]],
    dogChance: 0.14
  },

  park: {
    id: 'park',
    name: 'Công viên Bốn Mùa',
    icon: '🏞️',
    sub: 'Đài phun nước, cầu đá, xích đu & hồ vịt yên bình',
    surface: 'road',
    mapPos: [48, 76],
    defaultSpawn: [10.0, 8.5],
    stores: [],
    exits: [
      { to: 'city',    x: 6.5,  y: 5.5,  label: '🏙️ Thành phố',     spawnAtDest: [84.0, 89.5] },
      { to: 'flowers', x: 93.0, y: 36.0, label: '🌸 Cánh đồng hoa', spawnAtDest: [10.5, 90.0] },
      { to: 'beach',   x: 10.0, y: 90.5, label: '🏖️ Bãi biển',      spawnAtDest: [9.5, 54.0] }
    ],
    hotspots: [
      { id: 'park_bridge', x: 60.5, y: 52.5, label: '🌉 Cầu đá ngắm vịt bơi',   kind: 'pond' },
      { id: 'park_gazebo', x: 90.5, y: 17.5, label: '🏛️ Đình lục giác hóng gió', kind: 'bench' },
      { id: 'park_swing',  x: 57.5, y: 22.0, label: '🎠 Xích đu công viên',     kind: 'swing' },
      { id: 'park_bench',  x: 48.0, y: 86.0, label: '🪑 Ghế gỗ ven hồ',         kind: 'bench' }
    ],
    funcNpcs: [
      { id: 'painter', x: 26.5, y: 36.5 },
      { id: 'kid',     x: 62.0, y: 23.5 },
      { id: 'jogger',  x: 72.0, y: 75.5 }
    ],
    pedRoutes: [
      { spr: 'ped_m2', name: 'Anh Quân chạy thể dục', pts: [[25, 24], [35.5, 21], [46, 25], [44, 38], [35.5, 40], [25, 35]], sp: 6.6, lines: ['Một hai, một hai! Không khí công viên trong lành quá!', 'Chạy vài vòng quanh đài phun nước là khoẻ cả tuần!'] },
      { spr: 'ped_f1', name: 'Cô Thu dạo công viên', pts: [[26, 77], [39, 86], [58, 86], [76, 73], [58, 86], [39, 86]], sp: 4.5, lines: ['Mấy chú vịt dưới hồ bơi theo đàn trông thương ghê.', 'Họa sĩ Rêu vẽ tranh mèo có hồn lắm đấy!'] }
    ],
    scenicNpcs: [
      { spr: 'npc_grandpa',  name: 'Cụ Tâm hóng mát', x: 15.5, y: 45.5, lines: ['Ngồi dưới bóng cây nghe tiếng nước chảy thấy lòng nhẹ tênh.', 'Mèo con có vẻ thích tiếng đài phun nước nhỉ?'] },
      { spr: 'npc_student2', name: 'Bạn Ngọc ký họa', x: 79.5, y: 26.0, lines: ['Bước lên bậc đá đình lục giác kia nhìn xuống hồ đẹp như tranh vậy!', 'Mùa nào công viên cũng mang một sắc màu rất riêng.'] }
    ],
    critters: [
      { spr: 'critter_duck', x0: 38, y0: 63, x1: 47, y1: 65, sp: 1.8 },
      { spr: 'critter_duck', x0: 76, y0: 42, x1: 68, y1: 44, sp: 1.5 }
    ],
    straySpots: [[36.0, 40.0], [80.0, 69.5]],
    dogChance: 0.22
  },

  flowers: {
    id: 'flowers',
    name: 'Cánh đồng Hoa',
    icon: '🌸',
    sub: 'Cối xay gió, nhà kính, đình gỗ & muôn sắc hoa thơm',
    surface: 'grass',
    mapPos: [68, 52],
    defaultSpawn: [10.5, 90.0],
    stores: [],
    exits: [
      { to: 'park',    x: 7.5,  y: 93.0, label: '🏞️ Công viên',         spawnAtDest: [89.0, 33.5] },
      { to: 'rice',    x: 45.5, y: 6.5,  label: '🌾 Cánh đồng lúa',     spawnAtDest: [90.0, 15.0] },
      { to: 'forest',  x: 89.5, y: 18.5, label: '🌲 Rừng thông',        spawnAtDest: [53.0, 89.5] },
      { to: 'lantern', x: 90.5, y: 93.0, label: '🏮 Phố Cổ Đèn Lồng',   spawnAtDest: [90.0, 13.5] }
    ],
    hotspots: [
      { id: 'fl_windmill',   x: 19.5, y: 38.0, label: '🌾 Cối xay gió cổ điển', kind: 'windmill' },
      { id: 'fl_greenhouse', x: 19.0, y: 69.5, label: '🪴 Nhà kính ươm hoa',     kind: 'greenhouse' },
      { id: 'fl_gazebo',     x: 85.5, y: 60.0, label: '🍵 Đình gỗ thưởng hoa',   kind: 'bench' }
    ],
    funcNpcs: [
      { id: 'granny',       x: 48.0, y: 52.5 },
      { id: 'photographer', x: 33.5, y: 69.0 }
    ],
    pedRoutes: [
      { spr: 'ped_f2', name: 'Du khách Bảo Trân', pts: [[24, 78], [46, 54], [65.5, 38.5], [78, 28], [65.5, 38.5], [46, 54]], sp: 4.3, lines: ['Hương hoa oải hương với hướng dương quyện vào nhau thơm ngát!', 'Đi qua cây cầu gỗ nhỏ giữa vườn hoa thơ mộng thật!'] }
    ],
    scenicNpcs: [
      { spr: 'npc_lady',     name: 'Chị Hương yêu hoa', x: 60.5, y: 64.0, lines: ['Bà Lan kết vòng hoa khéo tay nhất vùng này đấy.', 'Mấy chú ong bướm cứ bay rập rờn quanh cổng hoa kìa.'] },
      { spr: 'npc_grandpa2', name: 'Ông Năm làm vườn',  x: 21.5, y: 72.5, lines: ['Nhà kính giữ ấm nên mùa đông mầm cây vẫn xanh tốt.', 'Lên bậc gỗ đình thưởng hoa ngắm toàn cảnh vườn thích lắm cháu ạ.'] }
    ],
    straySpots: [[71.5, 75.0], [26.0, 25.0]],
    dogChance: 0.18
  },

  rice: {
    id: 'rice',
    name: 'Cánh đồng Lúa',
    icon: '🌾',
    sub: 'Đường đê đồng quê, cầu gỗ, đống rơm vàng & guồng nước',
    surface: 'grass',
    mapPos: [22, 34],
    defaultSpawn: [12.5, 89.0],
    stores: [],
    exits: [
      { to: 'city',    x: 9.5,  y: 91.5, label: '🏙️ Thành phố',     spawnAtDest: [10.0, 26.0] },
      { to: 'forest',  x: 33.0, y: 6.0,  label: '🌲 Rừng thông',    spawnAtDest: [14.0, 26.5] },
      { to: 'flowers', x: 93.0, y: 12.5, label: '🌸 Cánh đồng hoa', spawnAtDest: [42.5, 9.5] }
    ],
    hotspots: [
      { id: 'rice_hay',   x: 26.5, y: 63.5, label: '🌾 Sân rơm vàng nô đùa',    kind: 'haystack' },
      { id: 'rice_wheel', x: 22.5, y: 79.5, label: '⚙️ Cầu gỗ & Guồng nước tre', kind: 'pond' }
    ],
    funcNpcs: [
      { id: 'farmer', x: 32.5, y: 68.5 }
    ],
    pedRoutes: [
      { spr: 'ped_m2', name: 'Anh Điền thăm đồng', pts: [[29, 72], [37.5, 63.5], [49, 54], [64, 40], [49, 54], [37.5, 63.5]], sp: 4.4, lines: ['Đi dọc đường đê gió đồng thổi lồng lộng mát cả người!', 'Lúa năm nay chắc hạt lắm, Bác Tư vui ra mặt.'] }
    ],
    scenicNpcs: [
      { spr: 'npc_lady2',   name: 'Cô Thắm nghỉ trưa', x: 49.0, y: 20.5, lines: ['Ngồi cạnh chòi tranh đầu đê uống gáo nước mát tỉnh cả người.', 'Cẩn thận kẻo bước hụt xuống ruộng nước nhé hai bạn nhỏ!'] },
      { spr: 'npc_grandpa', name: 'Bác Ba xem nước',   x: 63.0, y: 36.5, lines: ['Tiếng guồng nước quay đều nghe bình yên thật đấy.', 'Đi hết nhánh đê phía Tây Bắc qua cầu gỗ là tới bìa rừng thông rồi.'] }
    ],
    straySpots: [[24.5, 66.0], [56.0, 47.5]],
    dogChance: 0.24
  },

  forest: {
    id: 'forest',
    name: 'Rừng Thông Xanh',
    icon: '🌲',
    sub: 'Bậc đá rêu phong, cầu gỗ qua thác & bếp lửa cắm trại',
    surface: 'grass',
    mapPos: [48, 18],
    defaultSpawn: [23.0, 83.0],
    stores: [],
    exits: [
      { to: 'rice',     x: 11.5, y: 24.5, label: '🌾 Cánh đồng lúa',       spawnAtDest: [36.0, 8.5] },
      { to: 'flowers',  x: 56.0, y: 89.0, label: '🌸 Cánh đồng hoa',       spawnAtDest: [85.5, 22.0] },
      { to: 'starhill', x: 91.5, y: 36.0, label: '🔭 Đồi Sao Suối Khoáng', spawnAtDest: [16.5, 92.0] }
    ],
    hotspots: [
      { id: 'for_fire',   x: 78.5, y: 75.5, label: '🔥 Bếp lửa trại sưởi ấm',   kind: 'campfire' },
      { id: 'for_stream', x: 54.5, y: 55.5, label: '💧 Cầu gỗ thác suối trong', kind: 'stream' }
    ],
    funcNpcs: [
      { id: 'forager',  x: 29.0, y: 42.5 },
      { id: 'ranger',   x: 66.5, y: 63.5 },
      { id: 'merchant', x: 21.5, y: 31.0, nightPref: 1 }
    ],
    pedRoutes: [
      { spr: 'ped_m1', name: 'Phượt thủ Minh', pts: [[24, 82], [39.5, 87], [58, 88], [66, 68], [58, 88], [39.5, 87]], sp: 4.5, lines: ['Mùi nhựa thông quyện với tiếng thác đổ thích thật!', 'Kiểm lâm Sơn vừa nhắc coi chừng chó hoang quanh rừng đấy.'] }
    ],
    scenicNpcs: [
      { spr: 'npc_student', name: 'Bạn Khôi cắm trại', x: 74.5, y: 72.0, lines: ['Ngồi sưởi bên đống lửa củi nghe tí tách ấm cả đôi tay.', 'Leo hết bậc thang đá bên phải là lên thẳng Đồi Ngắm Sao & Suối Khoáng!'] }
    ],
    straySpots: [[16.0, 58.0], [80.0, 44.5]],
    dogChance: 0.32
  },

  beach: {
    id: 'beach',
    name: 'Bãi Biển Nắng Vàng',
    icon: '🏖️',
    sub: 'Đường ván gỗ, quầy nướng sàn gỗ, cầu tàu & hải đăng',
    surface: 'wood',
    mapPos: [24, 80],
    defaultSpawn: [10.0, 53.5],
    stores: [],
    exits: [
      { to: 'city',    x: 63.0, y: 6.5,  label: '🏙️ Thành phố',       spawnAtDest: [10.5, 87.5] },
      { to: 'park',    x: 6.5,  y: 56.5, label: '🏞️ Công viên',       spawnAtDest: [13.5, 87.5] },
      { to: 'lantern', x: 13.5, y: 75.5, label: '🏮 Phố Cổ Đèn Lồng', spawnAtDest: [78.0, 24.5] }
    ],
    hotspots: [
      { id: 'bch_shells', x: 49.0, y: 72.0, label: '🐚 Bãi cát tìm vỏ sò',     kind: 'shells' },
      { id: 'bch_chair',  x: 31.5, y: 66.5, label: '🏖️ Ghế dù tắm nắng biển',  kind: 'bench' },
      { id: 'bch_pier',   x: 84.5, y: 82.0, label: '⚓ Mũi cầu tàu ngắm biển', kind: 'pond' },
      { id: 'bch_cafe',   x: 11.5, y: 41.0, label: '🍹 Bàn cà phê ven biển',   kind: 'tea' }
    ],
    funcNpcs: [
      { id: 'fisher',     x: 76.5, y: 75.5 },
      { id: 'chef',       x: 63.5, y: 27.5 },
      { id: 'lighthouse', x: 82.5, y: 18.0 }
    ],
    pedRoutes: [
      { spr: 'ped_f2', name: 'Du khách Hải Anh', pts: [[15, 49], [34, 31], [48, 19], [34, 31]], sp: 4.8, lines: ['Gió biển mằn mặn mát rượi! Lên sàn gỗ quầy anh Hải ăn mực nướng ngon bá cháy!', 'Đêm xuống ngọn hải đăng quay tia sáng qua mặt biển đẹp mê hồn.'] }
    ],
    scenicNpcs: [
      { spr: 'npc_lady',     name: 'Chị Ngọc tắm nắng', x: 26.0, y: 69.5, lines: ['Nằm nghe sóng vỗ rì rào dưới tán dù mọi mệt mỏi tan biến hết.', 'Mèo con đi trên cát để lại dấu chân nhỏ xíu cưng ghê!'] },
      { spr: 'npc_student2', name: 'Anh Vũ lướt sóng',  x: 54.5, y: 46.5, lines: ['Sân bóng chuyền bãi biển hôm nay nắng đẹp tuyệt vời!', 'Ra mũi cầu tàu gỗ chú Bảy đang kéo được nhiều cá tươi lắm.'] }
    ],
    critters: [
      { spr: 'critter_seagull', x0: 82, y0: 84, x1: 89, y1: 81, sp: 2.2 },
      { spr: 'critter_seagull', x0: 66, y0: 76, x1: 72, y1: 73, sp: 1.7 }
    ],
    straySpots: [[39.5, 45.5], [64.0, 54.0]],
    dogChance: 0.16
  },

  lantern: {
    id: 'lantern',
    name: 'Phố Cổ Đèn Lồng',
    icon: '🏮',
    sub: 'Bờ kênh lát đá cổ kính, cầu gỗ vòm & gian hàng đèn lồng',
    surface: 'road',
    mapPos: [76, 80],
    defaultSpawn: [11.0, 88.0],
    stores: [],
    exits: [
      { to: 'city',     x: 7.5,  y: 91.0, label: '🏙️ Thành phố',           spawnAtDest: [88.0, 15.5] },
      { to: 'flowers',  x: 93.0, y: 10.5, label: '🌸 Cánh đồng hoa',       spawnAtDest: [87.0, 90.0] },
      { to: 'beach',    x: 78.0, y: 24.5, label: '🏖️ Bãi biển',            spawnAtDest: [17.0, 73.0] },
      { to: 'starhill', x: 86.0, y: 17.0, label: '🔭 Đồi Sao Suối Khoáng', spawnAtDest: [85.0, 89.5] }
    ],
    hotspots: [
      { id: 'lan_bridge', x: 49.5, y: 50.0, label: '🏮 Cầu gỗ thả đèn hoa đăng', kind: 'lantern_canal' },
      { id: 'lan_tea',    x: 36.5, y: 63.0, label: '🍵 Quán trà bên chân cầu',   kind: 'tea' }
    ],
    funcNpcs: [
      { id: 'artisan',  x: 62.5, y: 38.5 },
      { id: 'merchant', x: 72.5, y: 29.5 }
    ],
    pedRoutes: [
      { spr: 'ped_f1', name: 'Cô gái dạo phố cổ', pts: [[16, 83], [40.5, 59.5], [49.5, 50.0], [59.0, 42.0], [74, 28], [59.0, 42.0], [49.5, 50.0], [40.5, 59.5]], sp: 4.5, lines: ['Đứng trên cầu gỗ nhìn đèn lồng soi bóng xuống dòng kênh đẹp như cổ tích!', 'Nghệ nhân Ánh làm đèn lồng ngôi sao tinh xảo lắm đấy.'] }
    ],
    scenicNpcs: [
      { spr: 'npc_lady2',    name: 'Chị Liên mua đèn', x: 27.5, y: 72.0, lines: ['Mấy gian hàng gỗ ven kênh bán toàn đèn lồng thủ công xinh xắn.', 'Qua cầu gỗ đi thẳng hướng Đông Bắc là lên Đồi Ngắm Sao rồi.'] },
      { spr: 'npc_grandpa2', name: 'Cụ Đồ thưởng trà', x: 67.5, y: 34.0, lines: ['Phố cổ chiều buông lên đèn vàng ấm áp vô cùng!', 'Mèo ta đi qua cầu gỗ bước chân khéo léo thật.'] }
    ],
    straySpots: [[21.5, 77.5], [81.5, 21.5]],
    dogChance: 0.14
  },

  starhill: {
    id: 'starhill',
    name: 'Đồi Sao & Suối Khoáng',
    icon: '🔭',
    sub: 'Sàn gỗ suối khoáng nóng, bậc thang đá & đài thiên văn',
    surface: 'road',
    mapPos: [78, 22],
    defaultSpawn: [16.5, 92.0],
    stores: [],
    exits: [
      { to: 'forest',  x: 13.0, y: 93.5, label: '🌲 Rừng thông',      spawnAtDest: [87.5, 38.5] },
      { to: 'lantern', x: 88.0, y: 91.5, label: '🏮 Phố Cổ Đèn Lồng', spawnAtDest: [83.0, 20.0] }
    ],
    hotspots: [
      { id: 'sh_onsen',     x: 33.5, y: 66.5, label: '♨️ Sàn gỗ suối khoáng nóng',     kind: 'onsen' },
      { id: 'sh_telescope', x: 64.5, y: 28.5, label: '🔭 Kính thiên văn ngắm bầu trời', kind: 'telescope' },
      { id: 'sh_bench',     x: 40.5, y: 26.5, label: '🪑 Ghế gỗ ngắm mây tầng cao',     kind: 'bench' }
    ],
    funcNpcs: [
      { id: 'astrologer', x: 71.5, y: 28.5 }
    ],
    pedRoutes: [
      { spr: 'ped_f2', name: 'Khách nghỉ dưỡng Lan', pts: [[25, 88], [48, 81], [63, 88], [76, 88], [63, 88], [48, 81]], sp: 4.1, lines: ['Bước lên sàn gỗ cạnh hồ suối khoáng hơi ấm phả ra dễ chịu cực kỳ!', 'Leo hai nhịp cầu thang đá là lên tới tận kính thiên văn trên đỉnh đồi đấy.'] }
    ],
    scenicNpcs: [
      { spr: 'npc_student', name: 'Bạn Quân săn sao',  x: 43.5, y: 44.0, lines: ['Từ lối mòn giữa đồi này rẽ lên bậc thang đá là gặp Chiêm tinh gia Sao Khuê!', 'Đêm quang mây nhìn qua kính thiên văn thấy rõ dải Ngân Hà đấy.'] },
      { spr: 'npc_grandpa', name: 'Ông Giáo ngắm mây', x: 82.5, y: 84.5, lines: ['Đứng trên đồi cao hít thở không khí trong lành khoẻ cả người.', 'Mùa đông mà lên sàn gỗ suối khoáng sưởi ấm cùng mèo là tuyệt nhất!'] }
    ],
    straySpots: [[35.5, 68.0], [62.5, 31.5]],
    dogChance: 0.08
  }
};

function isWalkable(areaOrStore, isInterior, x, y) {
  return isMaskWalkable(maskKey(areaOrStore, isInterior), x, y);
}

// 360° Isometric Tangent Sliding: smoothly glides up diagonal stairs, narrow bridges & curved paths!
function moveWithSlide(areaOrStore, isInterior, ox, oy, dx, dy) {
  const key = maskKey(areaOrStore, isInterior);
  // If starting slightly off-mask for any reason, pull gently toward nearest walkable cell
  if (!isMaskWalkable(key, ox, oy)) {
    const [sx, sy] = nearestWalkablePoint(key, ox, oy, 10);
    return [sx, sy];
  }
  const stepLen = Math.hypot(dx, dy);
  if (stepLen < 1e-4) return [ox, oy];

  // 1. Direct movement check (with intermediate midpoint check if step is large so thin fences can't be tunneled)
  const nx = ox + dx, ny = oy + dy;
  const midOk = stepLen < 0.7 || isMaskWalkable(key, ox + dx * 0.5, oy + dy * 0.5);
  if (midOk && isMaskWalkable(key, nx, ny)) return [nx, ny];

  // 2. Angular deflection search (±15° up to ±80° around desired velocity angle)
  // This lets cardinal keys (W/A/S/D) glide effortlessly up 30°/45° isometric stairs & bridges!
  const baseAng = Math.atan2(dy, dx);
  const ANGLES = [15, -15, 30, -30, 45, -45, 60, -60, 75, -75];
  for (const deg of ANGLES) {
    const rad = (deg * Math.PI) / 180;
    const ang = baseAng + rad;
    // Project speed smoothly (keep minimum 0.55 factor so stairs don't feel sluggish)
    const scale = Math.max(0.55, Math.cos(rad));
    const tx = ox + Math.cos(ang) * stepLen * scale;
    const ty = oy + Math.sin(ang) * stepLen * scale;
    if (isMaskWalkable(key, tx, ty)) return [tx, ty];
  }

  // 3. Half-step fallback right up against exact curb/railing edge
  if (isMaskWalkable(key, ox + dx * 0.4, oy + dy * 0.4)) {
    return [ox + dx * 0.4, oy + dy * 0.4];
  }
  return [ox, oy];
}
