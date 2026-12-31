// ===== GUIDEBOOK (UPDATED FOR 2.5D OPEN-WORLD WALK) & DAILY/SEASONAL EVENTS =====
const GD = [
  { t: 'Bắt đầu', h: `<h3>Chào mừng bạn!</h3>
 <p>Bạn nuôi một chú mèo trong căn nhà nhỏ: giữ cho <b>bạn</b> và <b>mèo</b> khoẻ mạnh, no bụng và vui vẻ, đi làm kiếm tiền, mua đồ, đi dạo khám phá thế giới mở cùng mèo và kết bạn với người chơi khác.</p>
 <h4>Các nút trên màn hình chính</h4><ul>
 <li><b>Thanh trái trên:</b> tim đỏ = sức khoẻ của bạn, đùi gà = độ no của bạn.</li>
 <li><b>Khung ảnh dưới hai thanh:</b> hồ sơ và <b>Bạn bè</b>.</li>
 <li><b>Túi đồ</b> (góc trái dưới) và ô <b>MONEY</b> (tiền của bạn).</li>
 <li><b>Tờ lịch</b> và <b>đồng hồ</b> phía trên: xem ngày/tháng, mùa và giờ trong game.</li>
 <li><b>Màn hình TV:</b> bấm để xem <b>Sự kiện</b> và nhiệm vụ hằng ngày.</li>
 <li><b>Dấu ?</b>: bảng hướng dẫn này. <b>Bánh răng:</b> cài đặt nhạc và âm thanh.</li>
 <li><b>Khung ảnh bên phải:</b> đi làm. <b>Góc phải dưới:</b> Shop, Ngủ và Đi dạo.</li>
 <li><b>Chú mèo:</b> bấm thẳng vào mèo để xem thông tin và chăm sóc.</li></ul>
 <div class="tip">Tiền tối đa bạn giữ được là <b>17.070$</b>. Hãy tiêu bớt khi gần đầy nhé!</div>` },
  { t: 'Chăm mèo', h: `<h3>Chăm sóc mèo</h3>
 <p>Bấm vào mèo để mở bảng thông tin với 3 thanh: <b>sức khoẻ</b>, <b>độ no</b> và <b>vui vẻ</b>.</p>
 <h4>Cách chăm</h4><ul>
 <li><b>Vuốt ve:</b> tối đa 3 lần mỗi ngày, mỗi lần +1 vui vẻ.</li>
 <li><b>Dùng vật phẩm:</b> chọn thức ăn, đồ chơi, thuốc thú y, trang phục... trong túi.</li>
 <li><b>Lược chải lông:</b> +3 vui vẻ mỗi lần, độ bền 10 lần.</li>
 <li><b>Bóng len:</b> +12 vui vẻ và +2 sức khoẻ, dùng 1 lần/ngày.</li>
 <li><b>Trang phục đi dạo:</b> Khăn choàng len đỏ (giữ ấm mùa đông), Áo mưa vàng (chống mưa), Mũ cói (chống nắng hè), Nơ hồng (+thưởng mini-game), Áo choàng & Vòng thiên thần!</li></ul>` },
  { t: 'Đi làm', h: `<h3>Đi làm kiếm tiền</h3>
 <p>Bấm vào <b>khung ảnh bên phải</b> màn hình để chọn việc. Thời gian trong game sẽ trôi theo số tiếng làm.</p>
 <ul><li><b>Đi ship hàng:</b> 3 tiếng, +85$, −15 độ no.</li>
 <li><b>Phục vụ quán bar:</b> 5 tiếng, +120$, −25 độ no.</li>
 <li><b>Đi làm bảo vệ:</b> 4 tiếng, +150$, −45 độ no.</li></ul>
 <div class="tip"><b>Cẩn thận:</b> nếu độ no không đủ, phần thiếu sẽ bị trừ thẳng vào <b>sức khoẻ</b>. Hãy ăn no trước khi đi làm!</div>` },
  { t: 'Shop · Túi', h: `<h3>Cửa hàng và Túi đồ</h3>
 <h4>Cửa hàng ở nhà & 3 Tòa nhà Thành phố khi Đi dạo</h4><ul>
 <li>Khi đi dạo tại <b>Thành phố</b>, bạn có thể bước vào 3 tòa nhà chuyên biệt:</li>
 <li><b>🏥 Phòng khám:</b> chỉ bán thuốc, hộp sơ cứu, trà thảo mộc, vitamin, siro thú y, nhân sâm, protein & có bác sĩ khám chữa trực tiếp.</li>
 <li><b>👗 Cửa hàng quần áo:</b> chỉ bán trang phục & phụ kiện làm đẹp cho mèo (khăn len, áo mưa, mũ cói, nơ hồng, vòng cổ, áo choàng, vòng thiên thần).</li>
 <li><b>🛒 Siêu thị mini:</b> chỉ bán đồ ăn, thức uống, thức ăn mèo, đồ chơi tiện lợi và còi xua chó dữ.</li></ul>` },
  { t: 'Ngủ · Giờ', h: `<h3>Ngủ, Thời gian & 4 Mùa</h3>
 <p>Chọn số tiếng muốn ngủ bằng mũi tên rồi bấm <b>Ngủ</b>. Mỗi tiếng ngủ bạn được <b>+12 độ no</b> và <b>+6 sức khoẻ</b>, mèo được +3 sức khoẻ.</p>
 <ul><li><b>Ngày trong game</b> = <b>Ngày ngoài đời hiện tại + Số ngày đã chơi trong game</b> (mỗi khi đồng hồ trong game qua <b>00:00</b> sẽ cộng thêm <b>+1 ngày</b>).</li>
 <li>Bốn mùa thay đổi diện mạo toàn bộ bản đồ: <b>Xuân (tháng 3-5)</b> hoa đào nở, <b>Hạ (tháng 6-8)</b> nắng vàng rực rỡ, <b>Thu (tháng 9-11)</b> lá phong & lúa chín vàng, <b>Đông (tháng 12-2)</b> tuyết phủ trắng xoá.</li>
 <li>Ánh sáng trên đường phố, đèn cửa sổ, đèn lồng và ngọn hải đăng cũng tự động thay đổi mượt mà theo từng khung giờ sáng, chiều tà và ban đêm!</li></ul>` },
  { t: 'Đi dạo', h: `<h3>Đi dạo Thế giới mở 2.5D</h3>
 <p>Mua <b>Dây xích mèo</b> để mở tính năng <b>Đi dạo</b>. Chuyến đi dạo luôn xuất phát tại <b>Thành phố</b>!</p>
 <h4>Di chuyển & Khu vực kết nối</h4><ul>
 <li>Kéo <b>Joystick 360°</b> mượt mà (hoặc phím <b>WASD / Mũi tên</b>, hoặc chạm lên đường đi) để di chuyển tự do trên đường phố, vỉa hè, cầu gỗ, lối mòn. Giữ nút <b>⚡ Chạy</b> (hoặc Shift) để chạy nhanh.</li>
 <li><b>8 Khu vực nối liền nhau:</b> Thành phố ↔ Công viên ↔ Cánh đồng hoa ↔ Rừng thông ↔ Đồi Sao Suối Khoáng ↔ Cánh đồng lúa ↔ Bãi biển ↔ Phố Cổ Đèn Lồng. Bấm nút <b>🗺️ Bản đồ</b> để xem toàn bộ mạng lưới!</li>
 <li>Đứng trước cửa <b>Phòng khám, Cửa hàng quần áo, Siêu thị mini</b> ở Thành phố sẽ hiện nút <b>Đi vào</b> không gian bên trong.</li></ul>
 <h4>NPC, Mini-game & Tương tác bản đồ</h4><ul>
 <li><b>15+ NPC chức năng:</b> mỗi người có ngoại hình, cốt truyện, <b>mini-game riêng biệt</b> (câu cá giữ phao, sút bóng, xếp kem, gặt lúa, kết vòng hoa, pha màu vẽ, hái nấm, đánh đàn guitar, chụp ảnh mèo, nướng mực, nối chòm sao...) và phần thưởng đặc sản riêng!</li>
 <li><b>Cư dân & thú nhỏ làm cảnh:</b> người đi bộ trên phố, cụ già đọc báo, sinh viên uống trà sữa, vịt bơi hồ, hải âu đậu cầu tàu giúp phố phường luôn nhộn nhịp.</li>
 <li><b>Điểm tương tác bản đồ:</b> đài phun nước ước nguyện, ghế đá nghỉ chân, trạm xe buýt đi nhanh, bếp lửa trại sưởi ấm, suối khoáng nóng, kính thiên văn, nhặt vỏ sò bãi biển!</li></ul>` },
  { t: 'Bạn bè', h: `<h3>Kết bạn và thăm nhà</h3>
 <p>Bấm vào <b>khung avatar bên trái</b> để mở bảng bạn bè: kết bạn, nhắn tin chữ/ảnh/ghi âm, thu hồi tin nhắn và sang <b>Thăm nhà</b> cho mèo bạn ăn (+10 độ no mỗi 8 tiếng).</p>` },
  { t: 'Mẹo', h: `<h3>Kết thúc và mẹo hay</h3>
 <ul><li>Game kết thúc khi <b>độ no của mèo</b>, <b>sức khoẻ của bạn</b> hoặc <b>vui vẻ của mèo</b> về 0 (khi đi dạo luôn giữ lại mức an toàn tối thiểu 1).</li>
 <li>Mặc <b>Khăn len / Áo choàng</b> cho mèo vào mùa đông, <b>Áo mưa vàng</b> khi trời mưa và <b>Mũ cói</b> ngày nắng gắt để không bị phạt thời tiết!</li>
 <li>Mang theo <b>Còi xua chó dữ</b> (mua ở Siêu thị mini hoặc nhận từ Kiểm lâm Sơn) để thổi đuổi chó dữ ngay lập tức.</li></ul>` }
];

let gdI = 0;
function gdRender() {
  $('hgTabs').innerHTML = GD.map((g, i) => `<button class="bt${i === gdI ? ' on' : ''}" data-i="${i}" style="top:${9.2 + i * 10.1}%;height:10.1%">${g.t}</button>`).join('');
  $('hgC').innerHTML = GD[gdI].h;
  $('hgC').scrollTop = 0;
}
function openGd() { if (busy || state !== 'game') return; gdI = 0; gdRender(); $('hg').hidden = false; }

// Seasonal & Calendar Events
const evDate = (dc = dayCount()) => { const d = gdate(dc); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), w: d.getUTCDay() }; };
const EVS = [
  { id: 'sun', n: 'Chợ phiên Chủ nhật', ic: 'i_bread', at: g => g.w === 0, ds: 'Mỗi Chủ nhật', d: 'Cả phố họp chợ: đồ ăn rẻ hơn, thương nhân kéo đến đông hơn.', e: 'Đồ ăn trong Shop & Siêu thị −10% · Thương nhân hay gặp hơn khi đi dạo' },
  { id: 'fish', n: 'Thứ Tư Cá Tươi', ic: 'i_fish', at: g => g.w === 3, ds: 'Mỗi Thứ tư', d: 'Thuyền cá cập bến sớm, cá tươi giảm giá cho bé mèo.', e: 'Cá tươi và Pate cá ngừ −25%' },
  { id: 'ot', n: 'Tăng ca Thứ Bảy', ic: 'i_energy', at: g => g.w === 6, ds: 'Mỗi Thứ bảy', d: 'Cuối tuần cần thêm người làm, lương được cộng thêm.', e: 'Lương đi làm +20%' },
  { id: 'cat8', n: 'Ngày Hội Mèo', ic: 'i_treat', at: g => g.d === 8, ds: 'Ngày 8 hằng tháng', d: 'Ngày của các bé mèo: nhận quà và vuốt ve thoải mái.', e: 'Nhận: +10 vui cho mèo và 2 Bánh thưởng cá', claim: { l: 'Nhận quà', f: () => { cJ = cl(cJ + 10); inv.treat = (inv.treat || 0) + 2; return '+10 vui cho mèo và 2 Bánh thưởng cá'; } } },
  { id: 'tet', n: 'Tết Nguyên đán', ic: 'i_cake', at: g => g.m === 2 && g.d >= 16 && g.d <= 20, ds: '16-20 tháng 2', d: 'Năm mới đến rồi! Lì xì đầu năm cho bạn và mèo.', e: 'Mỗi ngày nhận: +88$ và +5 vui cho mèo', claim: { l: 'Nhận lì xì', f: () => { money += 88; capM(); cJ = cl(cJ + 5); return '+88$ và +5 vui cho mèo'; } } },
  { id: 'star', n: 'Đêm mưa sao băng', ic: 'i_halo', at: g => g.m === 8 && g.d >= 10 && g.d <= 14, ds: '10-14 tháng 8', d: 'Sao băng vụt qua bầu trời đêm, mèo thích ngắm lắm.', e: 'Đi dạo ban đêm: mỗi khu vực mới +4 vui cho mèo' },
  { id: 'xmas', n: 'Giáng sinh', ic: 'i_prem', at: g => g.m === 12 && g.d >= 24 && g.d <= 26, ds: '24-26 tháng 12', d: 'Ông già Noel để lại quà trước cửa nhà bạn.', e: 'Mỗi ngày nhận: +50$ và một món quà ngẫu nhiên', claim: { l: 'Mở quà', f: () => { money += 50; capM(); const k = ['cake', 'hamburger', 'medkit', 'catnip', 'mouse', 'ginseng'][ri(0, 5)]; inv[k] = (inv[k] || 0) + 1; return '+50$ và 1 ' + itn(k); } } },
  { id: 'bloom', n: 'Mùa hoa nở', ic: 'i_apple', at: g => g.m >= 3 && g.m <= 5, ds: 'Tháng 3-5', d: 'Xuân sang, hoa anh đào bay khắp phố phường và công viên.', e: 'Hiệu ứng cánh hoa xuân rơi lãng mạn trên các bản đồ' },
  { id: 'sumb', n: 'Hè biển xanh', ic: 'i_icecream', at: g => g.m >= 6 && g.m <= 8, ds: 'Tháng 6-8', d: 'Hè về, bãi biển rực nắng, kem và hải sản nướng đắt hàng.', e: 'Dù biển mở rực rỡ, đom đóm bay lung linh ban đêm' },
  { id: 'aut', n: 'Thu vàng', ic: 'i_rice', at: g => g.m >= 9 && g.m <= 11, ds: 'Tháng 9-11', d: 'Lúa chín vàng ươm, lá phong đỏ xoay theo làn gió thu.', e: 'Gặt lúa ở Cánh đồng lúa nhận thêm thưởng mùa gặt' },
  { id: 'win', n: 'Đông tuyết trắng', ic: 'i_herbal', at: g => g.m === 12 || g.m <= 2, ds: 'Tháng 12-2', d: 'Trời lạnh, tuyết phủ trắng mái nhà và rừng thông.', e: 'Ngâm suối khoáng nóng Đồi Sao hoặc sưởi lửa trại hồi thêm sức khoẻ' }
];

const evOn = id => { const e = EVS.find(x => x.id === id); return !!e && e.at(evDate(dayCount())); };
const evWorkMul = () => evOn('ot') ? 1.2 : 1;
const evClaimed = id => (st.evc || {})[id] === dayCount();
const wCnt = () => st.wkD === dayCount() ? st.wkN || 0 : 0;

function evWalkBonus() {
  if (evOn('star') && !isDay()) {
    cJ = cl(cJ + 4); renderHud();
    setTimeout(() => toast('Đêm sao băng: ' + ((rec && rec.cat) || 'Mèo') + ' ngắm sao, +4 vui'), 1500);
  }
}

const QS = [
  { id: 'pet', n: 'Vuốt ve mèo 3 lần', ic: 'i_brush', ok: () => pets() >= 3, pg: () => Math.min(3, pets()) + '/3', r: 15 },
  { id: 'work', n: 'Đi làm 1 lần', ic: 'i_energy', ok: () => st.wd === dayCount(), pg: () => st.wd === dayCount() ? '1/1' : '0/1', r: 25 },
  { id: 'walk', n: 'Đi dạo cùng mèo 1 lần', ic: 'i_leash', ok: () => wCnt() >= 1, pg: () => Math.min(1, wCnt()) + '/1', r: 30 },
  { id: 'care', n: 'Giữ mèo no ≥ 60 và vui ≥ 80', ic: 'i_fish', ok: () => cF >= 60 && cJ >= 80, pg: () => `no ${cF} · vui ${cJ}`, r: 20 }
];
const qClaimed = id => (st.qc || {})[id] === dayCount();
const qAll = () => QS.every(q => qClaimed(q.id));

function evBadge() {
  let b = false;
  try {
    b = EVS.some(e => e.claim && e.at(evDate(dayCount())) && !evClaimed(e.id)) ||
        QS.some(q => q.ok() && !qClaimed(q.id)) ||
        (qAll() && !qClaimed('bonus'));
  } catch (x) {}
  $('tvBd').hidden = !b || !rec;
}

let evT = 0;
const EVTABS = ['Sự kiện', 'Nhiệm vụ', 'Sắp tới', 'Mùa', 'Thành tích'];
function evRender() {
  $('evTabs').innerHTML = EVTABS.map((n, i) => `<button class="bt${i === evT ? ' on' : ''}" data-i="${i}" style="top:${9.2 + i * 10.1}%;height:10.1%">${n}</button>`).join('');
  const g = evDate(dayCount()), dc = dayCount(), dd = `${g.d}/${g.m}`;
  let h = '';
  if (evT === 0) {
    h = `<h3>Sự kiện hôm nay</h3><p>${WD[g.w]} · ${dd}/${g.y} (Đã chơi ${dc} ngày) · ${SEAS[season()]}</p>`;
    EVS.filter(e => e.at(g)).forEach(e => {
      const cd = evClaimed(e.id);
      h += `<div class="ec${cd ? ' done' : ''}"><img src="${ic(e.ic)}" alt=""><div><h4>${e.n}</h4><p>${e.d}</p><p class="ef">${e.e}</p><p class="st">Đang diễn ra · ${e.ds}</p></div>${e.claim ? `<button class="pb" data-c="${e.id}"${cd ? ' disabled' : ''}>${cd ? 'Đã nhận' : e.claim.l}</button>` : ''}</div>`;
    });
  } else if (evT === 1) {
    h = `<h3>Nhiệm vụ hằng ngày</h3><p>Làm mới lúc 00:00 giờ trong game. Hoàn thành rồi bấm nhận thưởng.</p>`;
    QS.forEach(q => {
      const ok = q.ok(), cd = qClaimed(q.id);
      h += `<div class="ec${cd ? ' done' : ''}"><img src="${ic(q.ic)}" alt=""><div><h4>${q.n}</h4><p class="st">${cd ? 'Đã nhận thưởng' : ok ? 'Đã hoàn thành!' : 'Tiến độ: ' + q.pg()}</p><p class="ef">Thưởng: +${q.r}$</p></div><button class="pb" data-q="${q.id}"${ok && !cd ? '' : ' disabled'}>${cd ? 'Đã nhận' : 'Nhận'}</button></div>`;
    });
    const al = qAll(), bc = qClaimed('bonus');
    h += `<div class="ec${bc ? ' done' : ''}"><img src="${ic('i_milk')}" alt=""><div><h4>Hoàn thành tất cả</h4><p class="st">${al ? 'Đã xong cả 4 nhiệm vụ!' : 'Nhận hết 4 nhiệm vụ để mở thưởng thêm'}</p><p class="ef">Thưởng: +40$ và 1 Hộp sữa tươi</p></div><button class="pb" data-q="bonus"${al && !bc ? '' : ' disabled'}>${bc ? 'Đã nhận' : 'Nhận'}</button></div>`;
  } else if (evT === 3) {
    const s = season();
    const T = {
      spring: ['Tháng 3-5', 'Mưa xuân, trời quang ấm áp, cánh hoa đào bay', 'Cánh đồng hoa, Công viên, Phố Cổ Đèn Lồng'],
      summer: ['Tháng 6-8', 'Nắng gắt, mưa rào mùa hạ, trời quang, đom đóm đêm', 'Bãi biển, Cánh đồng lúa'],
      autumn: ['Tháng 9-11', 'Gió mùa thu lá bay, mưa nhẹ, trời trong', 'Cánh đồng lúa chín vàng, Rừng thông, Phố Đèn Lồng'],
      winter: ['Tháng 12-2', 'Tuyết rơi nhiều tầng, sương lạnh, trời quang', 'Thành phố tuyết, Rừng thông, Suối khoáng nóng Đồi Sao']
    }[s];
    h = `<h3>${SEAS_ICON[s]} ${SEAS[s]}</h3><p>${T[0]} trong lịch game.</p><h4>Thời tiết & hiệu ứng mùa</h4><p>${T[1]}.</p><h4>Điểm đến lý tưởng</h4><p>${T[2]}.</p><h4>Trang phục bảo vệ mèo</h4><ul><li><b>Khăn choàng len / Áo choàng:</b> giữ ấm hoàn toàn khi trời tuyết & gió lạnh.</li><li><b>Áo mưa vàng:</b> chống ướt lông & +2 vui khi trời mưa.</li><li><b>Mũ cói đi biển:</b> che nắng gắt mùa hè.</li></ul>`;
  } else if (evT === 4) {
    const wl = (st.wl || []).length;
    h = `<h3>Thành tích của bạn</h3><ul><li>Ngày hiện tại trong game: <b>${dd}/${g.y}</b> (Đã chơi <b>${dc}</b> ngày)</li><li>Tổng số lượt đi dạo: <b>${st.wT || 0}</b></li><li>Số ngày đã đi dạo: <b>${wl}</b></li><li>Mèo hoang đã kết bạn: <b>${st.sc || 0}</b></li><li>Mini-game NPC chiến thắng: <b>${st.mgW || 0}</b></li><li>Giới hạn độ no: <b>${mxF()}</b> · Giới hạn sức khoẻ: <b>${mxH()}</b></li><li>Tiền hiện có: <b>${money}$</b></li></ul><div class="tip">Càng đi dạo nhiều, cuốn lịch càng có nhiều dấu chân mèo!</div>`;
  } else {
    h = `<h3>Sự kiện sắp tới</h3><p>Dự báo theo lịch trong game.</p>`;
    let n = 0;
    EVS.filter(e => !e.at(g)).forEach(e => {
      for (let k = 1; k <= 366; k++) {
        if (e.at(evDate(dc + k))) {
          const f = evDate(dc + k); n++;
          h += `<div class="ec off"><img src="${ic(e.ic)}" alt=""><div><h4>${e.n}</h4><p>${e.d}</p><p class="ef">${e.e}</p><p class="st">Còn ${k} ngày · ${WD[f.w]} ${f.d}/${f.m} · ${e.ds}</p></div></div>`;
          break;
        }
      }
    });
    if (!n) h += '<p>Chưa có sự kiện nào sắp tới.</p>';
  }
  $('evC').innerHTML = h;
}

function openEv() { if (busy || visiting || state !== 'game') return; evT = 0; evRender(); $('evp').hidden = false; evBadge(); }

function initEvents() {
  fixScroll($('hgC'));
  fixScroll($('evC'));
  $('help').onclick = openGd;
  $('hgTabs').onclick = e => { const b = e.target.closest('.bt'); if (b) { gdI = +b.dataset.i; gdRender(); } };
  $('hgX').onclick = () => $('hg').hidden = true;
  $('hg').onclick = e => { if (e.target.id === 'hg') $('hg').hidden = true; };

  $('tv').onclick = openEv;
  $('evTabs').onclick = e => { const b = e.target.closest('.bt'); if (b) { evT = +b.dataset.i; evRender(); $('evC').scrollTop = 0; } };
  $('evX').onclick = () => $('evp').hidden = true;
  $('evp').onclick = e => { if (e.target.id === 'evp') $('evp').hidden = true; };
  $('evC').onclick = e => {
    const b = e.target.closest('button[data-c],button[data-q]'); if (!b || b.disabled) return;
    st.evc = st.evc || {}; st.qc = st.qc || {};
    if (b.dataset.c) {
      const ev = EVS.find(x => x.id === b.dataset.c);
      if (!ev || !ev.claim || evClaimed(ev.id) || !ev.at(evDate(dayCount()))) return;
      const m = ev.claim.f(); st.evc[ev.id] = dayCount(); toast('Nhận được ' + m);
    } else {
      const id = b.dataset.q; if (qClaimed(id)) return;
      if (id === 'bonus') { if (!qAll()) return; money += 40; capM(); inv.milk = (inv.milk || 0) + 1; toast('Thưởng hoàn thành tất cả: +40$ và 1 Hộp sữa tươi'); }
      else { const q = QS.find(x => x.id === id); if (!q || !q.ok()) return; money += q.r; capM(); toast('Hoàn thành nhiệm vụ: +' + q.r + '$'); }
      st.qc[id] = dayCount();
    }
    renderHud(); save(); evRender(); evBadge();
  };
}
