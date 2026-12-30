// ===== 15+ FUNCTIONAL NPCS (UNIQUE DIALOGUES, SHOPS, MINI-GAMES & REWARDS) =====
// Every functional NPC has:
// - unique pixel-art sprite (spr: 'npc_<id>')
// - role subtitle & season/time-aware dialogue lines
// - unique mini-game key ('mg') with distinct gameplay & exclusive rewards
// - optional specialty shop or gift action

const FUNC_NPCS = {
  painter: {
    id: 'painter',
    name: 'Họa sĩ Rêu',
    role: 'Họa sĩ Ký họa Công viên',
    spr: 'npc_painter',
    badge: '🎨',
    greet: s => ({
      spring: 'Hoa xuân rơi trên lông bé mèo kìa! Đứng yên cho tôi pha màu ký họa một bức nhé?',
      summer: 'Nắng hạ trong veo thế này mà vẽ chân dung mèo cưng là rực rỡ hết ý!',
      autumn: 'Sắc vàng mùa thu tôn lên đôi mắt tròn xoe của chú mèo quá đi mất!',
      winter: 'Tuyết trắng làm nền cho bức tranh mèo cưng thì nghệ thuật phải biết!'
    }[s]),
    talk: [
      'Mỗi sắc màu đều có cảm xúc riêng: vàng của nắng ấm, xanh của bình yên, hồng của niềm vui!',
      'Tôi đi khắp Công viên và Cánh đồng hoa để săn những khoảnh khắc dịu dàng nhất.'
    ],
    mgLabel: '🎨 Pha màu vẽ mèo',
    mgKey: 'palette'
  },

  farmer: {
    id: 'farmer',
    name: 'Bác Tư nông dân',
    role: 'Lão nông Cánh đồng Lúa',
    spr: 'npc_farmer',
    badge: '🌾',
    greet: s => ({
      spring: 'Lúa xuân đang thì con gái xanh mướt! Hai cháu ra đồng hóng gió đấy à?',
      summer: 'Nắng hè làm bông lúa trổ đòng nhanh lắm, nhưng lũ chim sẻ cũng kéo tới phá ghê!',
      autumn: 'Mùa gặt vàng ươm tới rồi! Phụ bác một tay gặt lúa đuổi chim sẻ nhé, bác hậu tạ!',
      winter: 'Đồng đông nghỉ vụ mà bác vẫn giữ mấy hũ bánh gạo dẻo thơm đãi khách quý đây!'
    }[s]),
    talk: [
      'Bác nhìn dáng mây cuối chân trời là đoán được thời tiết khu vực kế tiếp ngay!',
      'Hạt gạo làm ra vất vả mà thơm thảo, ăn một miếng cơm nắm là có sức đi khắp vùng.'
    ],
    giftLabel: '🍙 Xin cơm nắm quê',
    giftFn: e => {
      if (e.gifted) return 'Bác gửi cháu phần cơm nắm rồi, ăn cho ấm bụng nhé!';
      e.gifted = 1; inv.rice = (inv.rice || 0) + 1; save();
      return 'Bác Tư dúi vào tay bạn một nắm cơm còn ấm: "Ăn lấy thảo!" (+1 Cơm nắm)';
    },
    forecast: true,
    mgLabel: '🌾 Gặt lúa đuổi chim',
    mgKey: 'harvest'
  },

  granny: {
    id: 'granny',
    name: 'Bà Lan bán hoa',
    role: 'Nghệ nhân Kết hoa & Trà thảo mộc',
    spr: 'npc_granny',
    badge: '💐',
    greet: s => ({
      spring: 'Xuân về trăm hoa đua nở! Lại đây bà kết vòng hoa đội đầu cho bé mèo nào.',
      summer: 'Hương sen và hướng dương mùa hạ thơm dịu lắm con ơi.',
      autumn: 'Cúc thu vàng rực cả triền đồi, bà có ủ ấm trà thảo mộc nóng đây.',
      winter: 'Trời lạnh thế này mà có chén trà hoa ấm với vòng hoa khô thì quý lắm!'
    }[s]),
    talk: [
      'Hoa nở có thì, người thương mèo nhìn ánh mắt là bà biết ngay con chu đáo thế nào.',
      'Kết một vòng hoa đẹp cần nhớ đúng thứ tự từng cánh hoa để hương thơm hoà quyện.'
    ],
    giftLabel: '🍵 Xin trà thảo mộc ấm',
    giftFn: e => {
      if (e.gifted) return 'Ấm trà bà vừa rót hết cho con rồi, uống khi còn ấm nhé!';
      e.gifted = 1; inv.herbal = (inv.herbal || 0) + 1; save();
      return 'Bà Lan rót đầy bình trà thơm ngát: "Uống cho khỏe người con nhé!" (+1 Trà thảo mộc)';
    },
    mgLabel: '🌸 Kết vòng hoa theo mẫu',
    mgKey: 'garland'
  },

  vendor: {
    id: 'vendor',
    name: 'Chú Kem Vui Tính',
    role: 'Xe Kem Ngọt Thành Phố',
    spr: 'npc_vendor',
    badge: '🍦',
    greet: () => 'Kem ốc quế mát lạnh, bánh kem dâu tươi đây! Phụ chú xếp tháp kem cho khách đông quá tay nè!',
    talk: [
      'Bí quyết xếp tháp kem 5 tầng không đổ là đôi tay phải thật khéo và né mấy viên đá lạnh ra!',
      'Trời nắng ăn kem để giải nhiệt, trời lạnh ăn kem để... cảm nhận mùa đông!'
    ],
    shopIds: ['icecream', 'cake', 'milk', 'treat'],
    mgLabel: '🍦 Hứng kem xếp tháp',
    mgKey: 'icecream'
  },

  kid: {
    id: 'kid',
    name: 'Bé Na Tinh Nghịch',
    role: 'Cầu thủ Nhí Công Viên',
    spr: 'npc_kid',
    badge: '⚽',
    greet: () => 'Oa! Mèo dễ thương quá! Anh/chị thi sút bóng qua tay em không? Sút trúng em tặng quà liền!',
    talk: [
      'Em tập làm thủ môn cả tuần nay rồi, không dễ sút vào lưới của em đâu nha!',
      'Mỗi lần bé mèo kêu meo meo cổ vũ là em vui ơi là vui!'
    ],
    giftLabel: '🐾 Cho bé Na xoa mèo',
    giftFn: e => {
      if (e.petted) return 'Lông mèo mềm như bông gòn ấy, em thích quá!';
      e.petted = 1; cJ = cl(cJ + 5); const c = ri(6, 12); walkGainMoney(c);
      return `Bé Na cười khanh khách xoa đầu mèo! Mèo +5 vui, bé tặng bạn ${c}$ tiền tiêu vặt.`;
    },
    mgLabel: '⚽ Sút bóng vào gôn',
    mgKey: 'soccer'
  },

  fisher: {
    id: 'fisher',
    name: 'Chú Bảy Câu Cá',
    role: 'Cần thủ Cầu Tàu Biển',
    spr: 'npc_fisher',
    badge: '🎣',
    greet: () => 'Suỵt... nhìn mặt nước gợn sóng kìa! Hôm nay đàn cá biển về đông lắm, cầm cần thử sức với chú không?',
    talk: [
      'Khi cá cắn câu, cháu phải giữ thanh phao xanh bám theo nhịp cá vùng vẫy thì mới kéo lên được!',
      'Đôi khi dưới đáy biển sâu còn vớt được cả Ngọc trai ánh trăng quý hiếm nữa đấy.'
    ],
    shopIds: ['fish', 'tuna'],
    mgLabel: '🎣 Câu cá giữ thanh phao',
    mgKey: 'fishing'
  },

  forager: {
    id: 'forager',
    name: 'Cô Thảo Hái Nấm',
    role: 'Người Sưu tầm Thảo mộc Rừng Thông',
    spr: 'npc_forager',
    badge: '🍄',
    greet: s => s === 'autumn'
      ? 'Mùa thu sau cơn mưa nấm rừng mọc nhiều vô kể! Cùng cô phân loại nấm lành nấu súp nhé!'
      : 'Chào hai bạn nhỏ! Dưới tán thông có nhiều nấm lành và táo rừng ngọt lắm, nhưng nhớ tránh nấm độc tím nha!',
    talk: [
      'Nấm mũ đỏ chấm trắng và táo rừng thì thơm bổ, còn nấm tím sẫm có gai thì tuyệt đối đừng chạm vào!',
      'Nếu lỡ gặp chó dữ trong rừng, nhớ chạy thật nhanh hoặc thổi còi của bác Kiểm lâm nhé.'
    ],
    giftLabel: '🍎 Xin táo rừng chín',
    giftFn: e => {
      if (e.gifted) return 'Giỏ táo cô hái sáng nay tặng cháu quả ngon nhất rồi đấy.';
      e.gifted = 1; inv.apple = (inv.apple || 0) + 1; save();
      return 'Cô Thảo chọn quả táo đỏ mọng nhất đưa bạn: (+1 Táo chín)';
    },
    mgLabel: '🍄 Hái nấm lành né nấm độc',
    mgKey: 'mushroom'
  },

  jogger: {
    id: 'jogger',
    name: 'Anh Khoa Điền Kinh',
    role: 'Vận động viên Chạy bộ',
    spr: 'npc_jogger',
    badge: '🏃',
    greet: () => 'Chào người anh em! Dắt mèo đi bộ dẻo dai đấy — làm một chặng đua nước rút quanh công viên với mình không?',
    talk: [
      'Bí quyết chạy nước rút là guồng chân Trái - Phải thật đều nhịp, đừng bấm loạn một bên!',
      'Vận động xong cơ thể khoan khoái, đi dạo đường xa đỡ tốn sức hơn hẳn.'
    ],
    mgLabel: '👟 Thi chạy nước rút',
    mgKey: 'sprint'
  },

  guitarist: {
    id: 'guitarist',
    name: 'Nhạc công Phong',
    role: 'Nghệ sĩ Guitar Đường Phố',
    spr: 'npc_guitarist',
    badge: '🎸',
    greet: () => 'ố ồ, một khán giả bốn chân đáng yêu! Cùng mình đệm một bản guitar đường phố khuấy động quảng trường nhé?',
    talk: [
      'Âm nhạc làm phố phường ấm lại ngay cả trong những ngày mưa hay tuyết rơi.',
      'Chỉ cần gảy đúng 4 dây đàn khi nốt nhạc chạm vạch vàng, mèo cưng sẽ nhún nhảy mê tít!'
    ],
    mgLabel: '🎸 Đệm đàn Guitar 4 dây',
    mgKey: 'guitar'
  },

  photographer: {
    id: 'photographer',
    name: 'Thợ ảnh Minh Anh',
    role: 'Nhiếp ảnh gia Thú cưng',
    spr: 'npc_photographer',
    badge: '📸',
    greet: () => 'Ánh sáng hôm nay tuyệt đẹp! Cầm máy ảnh canh chụp đúng khoảnh khắc bé mèo tạo dáng giữa đồng hoa nhé?',
    talk: [
      'Mèo thường hiếu động lắm, phải đợi đúng giây phút nó lọt vào tâm khung ngắm mới có bức ảnh để đời!',
      'Ảnh đẹp đăng tạp chí Thú Cưng là mình chia nhuận bút hậu hĩnh ngay!'
    ],
    mgLabel: '📸 Chụp khoảnh khắc mèo',
    mgKey: 'photo'
  },

  ranger: {
    id: 'ranger',
    name: 'Kiểm lâm Sơn',
    role: 'Đội trưởng Bảo vệ Rừng Thông',
    spr: 'npc_ranger',
    badge: '🔭',
    greet: () => 'Chào cháu! Rừng thông hôm nay có nhiều chim quý và sóc nhỏ về làm tổ. Phụ bác soi ống nhòm kiểm đếm nhé!',
    talk: [
      'Đi rừng gặp chó hoang thì đừng hoảng: một tiếng Còi xua chó âm tần cao sẽ làm chúng bỏ chạy ngay.',
      'Nếu giúp bác khảo sát thú rừng xuất sắc, bác sẽ tặng cháu chiếc Còi kiểm lâm chuyên dụng!'
    ],
    mgLabel: '🔭 Soi ống nhòm tìm thú',
    mgKey: 'ranger'
  },

  chef: {
    id: 'chef',
    name: 'Đầu bếp Hải',
    role: 'Quầy Hải Sản Nướng Bãi Biển',
    spr: 'npc_chef',
    badge: '🦑',
    greet: () => 'Xèo xèo~ Mực tươi vừa kéo dưới biển lên đây! Đứng canh bếp than lật mực chín vàng chuẩn vị giúp anh một mẻ nào!',
    talk: [
      'Nướng hải sản quan trọng nhất là canh lửa: vớt sớm thì còn sống, để quá tay là khét lẹt ngay!',
      'Nướng khéo anh thưởng ngay xiên Mực nướng biển thơm lừng ăn hồi sức cực đã!'
    ],
    shopIds: ['fish', 'hamburger', 'bento'],
    mgLabel: '🔥 Canh lửa nướng mực biển',
    mgKey: 'grill'
  },

  lighthouse: {
    id: 'lighthouse',
    name: 'Cô Gác Đèn Hải Yến',
    role: 'Người Giữ Hải Đăng Mũi Đá',
    spr: 'npc_lighthouse',
    badge: '⚓',
    greet: () => 'Từ mũi đá hải đăng nhìn ra biển rộng bao la! Tàu cá ngoài khơi đang nháy đèn hỏi luồng, giúp mình phát tín hiệu đáp lại nhé?',
    talk: [
      'Tín hiệu đèn biển gồm chớp Ngắn và chớp Dài — chỉ cần nhìn kỹ nhịp tàu báo rồi bấm đáp lại y hệt!',
      'Thủy thủ đoàn mỗi lần cập bến an toàn đều gửi tặng ngọc trai và quà biển hậu hĩnh lắm.'
    ],
    forecast: true,
    mgLabel: '🚨 Phát tín hiệu Hải đăng',
    mgKey: 'lighthouse'
  },

  artisan: {
    id: 'artisan',
    name: 'Nghệ nhân Đèn Lồng Ánh',
    role: 'Bậc thầy Đèn Hoa Đăng Phố Cổ',
    spr: 'npc_artisan',
    badge: '🏮',
    greet: () => 'Chào khách phương xa tới Phố Cổ Đèn Lồng! Giúp tôi thắp sáng đồng loạt dàn đèn sao cổ truyền trước giờ hội nhé?',
    talk: [
      'Mỗi chiếc đèn lồng liên kết ánh sáng với hai chiếc đèn sát cạnh — chạm khéo vài nhịp là cả dàn cùng rực sáng!',
      'Ánh đèn sao mang lại bình an và niềm vui lớn cho chú mèo nhỏ của bạn.'
    ],
    mgLabel: '🏮 Thắp sáng dàn đèn cổ',
    mgKey: 'lanterns'
  },

  astrologer: {
    id: 'astrologer',
    name: 'Chiêm tinh gia Sao Khuê',
    role: 'Đài Quan sát Đồi Ngắm Sao',
    spr: 'npc_artisan',
    badge: '✨',
    greet: () => 'Trên đỉnh Đồi Sao này, bầu trời gần ngay trước mắt. Hãy thử nối các vì sao thành Chòm Sao Tiểu Miêu huyền thoại nhé!',
    talk: [
      'Chòm sao Tiểu Miêu gồm 6 ngôi sao sáng nối liền nhau từ đầu tới chóp đuôi cong.',
      'Sau khi ngắm sao xong, đừng quên ghé hồ suối khoáng nóng bên dưới ngâm mình hồi sức nhé!'
    ],
    forecast: true,
    mgLabel: '✨ Nối chòm sao Tiểu Miêu',
    mgKey: 'stars'
  }
};

// Reward helper applying pink bow (+15% money bonus!)
function walkGainMoney(baseCoins) {
  const hasBow = (st.eq || '').includes('p');
  const finalCoins = hasBow ? Math.ceil(baseCoins * 1.15) : baseCoins;
  money += finalCoins;
  capM();
  if (window.WK) window.WK.stat.coins += finalCoins;
  renderHud();
  sfx('sx_coin');
  return finalCoins;
}
