/**
 * ZTECH – ZALO BOT QUẢN TRỊ
 * Nối Google Sheet (Ztech PC + Ztech Media) với Zalo Bot chính thức (bot.zaloplatforms.com).
 *
 * Bot nhắn RIÊNG từng người (1-1), không cần vào nhóm Zalo.
 * Mã bot (token) KHÔNG dán vào file này: dán vào Cài đặt dự án → Thuộc tính tập lệnh,
 * tên thuộc tính: ZALO_BOT_TOKEN
 *
 * Cài đặt: chạy hàm  caiDat  một lần (xem hướng dẫn kèm theo).
 */

// ====== CẤU HÌNH ======
const PC_ID    = '1bzKHvTGprorTySBtVIksByn4ezopuTAKlmG8kJ6dq9U'; // Danh sách mặt hàng - săn khách FB
const LAI_ID   = '13Olr3Z6txJz0PcUdwlQd_cw-mrJIxWaVTCjVXjOkpP4'; // Lãi lỗ Z-Tech – theo ngày & tháng
const MEDIA_ID = '1tiObttR-K6RY-xRwvDHMP2Fbqf0hSmmqJgFOffREMUw'; // Ztech Media – Giao việc & Theo dõi kênh
const TZ = 'Asia/Ho_Chi_Minh';
const API = 'https://bot-api.zaloplatforms.com/bot';

const TAB_NGUOI = 'Zalo Bot';        // danh bạ: ai được nhận gì (tạo trong file PC)
const TAB_DAGUI = '_Zalo đã gửi';    // chống gửi trùng (ẩn)

// Cột trong tab "Báo cáo" (PC), tính từ 0
const BC = { MA: 0, TG: 1, NICH: 2, LOAI: 3, NHOM: 4, LINK: 5, MON: 6, GIA: 8, NGUOI: 9, DEXUAT: 12, TT: 14 };
// Cột trong tab "Giao việc" (Media), tính từ 0
const GV = { NGAY: 0, NHAN: 1, KENH: 2, VIEC: 3, CHITIET: 4, HAN: 5, TT: 6, KQ: 7, GHICHU: 8 };

// ====== CÀI ĐẶT ======
function caiDat() {
  const token = PropertiesService.getScriptProperties().getProperty('ZALO_BOT_TOKEN');
  if (!token) throw new Error('Chưa có ZALO_BOT_TOKEN trong Thuộc tính tập lệnh.');
  const me = goiApi_('getMe', {});
  Logger.log('Bot: ' + JSON.stringify(me));
  try { goiApi_('deleteWebhook', {}); } catch (e) {}   // dùng getUpdates nên tắt webhook

  const pc = SpreadsheetApp.openById(PC_ID);
  let sh = pc.getSheetByName(TAB_NGUOI);
  if (!sh) {
    sh = pc.insertSheet(TAB_NGUOI);
    sh.appendRow(['Tên Zalo', 'chat_id', 'Vai trò', 'Ghi chú']);
    sh.setFrozenRows(1);
    sh.getRange('E1').setValue('Vai trò hợp lệ: Quản lý | Content | Editor | Sale | Chờ duyệt (mặc định, chưa được làm gì)');
  }
  let dg = pc.getSheetByName(TAB_DAGUI);
  if (!dg) { dg = pc.insertSheet(TAB_DAGUI); dg.appendRow(['Khoá', 'Lúc gửi']); dg.hideSheet(); }

  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('docTinZalo').timeBased().everyMinutes(1).create();
  ScriptApp.newTrigger('baoViecAnh').timeBased().everyMinutes(5).create();
  ScriptApp.newTrigger('chaoSang').timeBased().atHour(8).nearMinute(0).inTimezone(TZ).everyDays(1).create();
  ScriptApp.newTrigger('nhacHan').timeBased().atHour(16).nearMinute(0).inTimezone(TZ).everyDays(1).create();
  ScriptApp.newTrigger('tongKetToi').timeBased().atHour(21).nearMinute(0).inTimezone(TZ).everyDays(1).create();
  Logger.log('Xong. Mọi người nhắn "hi" cho bot, rồi anh điền Vai trò trong tab "' + TAB_NGUOI + '".');
}

// ====== GỌI API ZALO ======
function goiApi_(ham, payload) {
  const token = PropertiesService.getScriptProperties().getProperty('ZALO_BOT_TOKEN');
  const res = UrlFetchApp.fetch(API + token + '/' + ham, {
    method: 'post', contentType: 'application/json',
    payload: JSON.stringify(payload || {}), muteHttpExceptions: true,
  });
  const body = res.getContentText();
  let data; try { data = JSON.parse(body); } catch (e) { throw new Error(ham + ' trả về: ' + body); }
  if (data.ok === false) throw new Error(ham + ' lỗi: ' + body);
  return data.result;
}

function gui_(chatId, text) {
  if (!chatId || !text) return;
  // Zalo giới hạn 2000 ký tự / tin → cắt theo dòng
  const phan = []; let cur = '';
  String(text).split('\n').forEach(l => {
    while (l.length > 1900) { phan.push(l.slice(0, 1900)); l = l.slice(1900); }
    if ((cur + '\n' + l).length > 1900) { phan.push(cur); cur = l; } else { cur = cur ? cur + '\n' + l : l; }
  });
  if (cur) phan.push(cur);
  phan.forEach(p => { try { goiApi_('sendMessage', { chat_id: String(chatId), text: p }); } catch (e) { Logger.log(e); } Utilities.sleep(300); });
}

// ====== DANH BẠ ======
function danhBa_() {
  const sh = SpreadsheetApp.openById(PC_ID).getSheetByName(TAB_NGUOI);
  const v = sh.getDataRange().getValues().slice(1);
  return v.filter(r => r[1]).map((r, i) => ({ ten: String(r[0]), id: String(r[1]), vaiTro: chuanVaiTro_(r[2]), dong: i + 2 }));
}
function chuanVaiTro_(v) { // "Quản Lý", "quan ly", "QUẢN LÝ" → "Quản lý"
  const s = String(v || '').normalize('NFC').trim().toLowerCase();
  const k = s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd');
  const map = { 'quan ly': 'Quản lý', 'content': 'Content', 'editor': 'Editor', 'sale': 'Sale', 'cho duyet': 'Chờ duyệt' };
  return map[k] || String(v || '').trim();
}
function nguoi_(chatId) { return danhBa_().find(p => p.id === String(chatId)); }
function quanLy_() { return danhBa_().filter(p => p.vaiTro === 'Quản lý'); }
function guiQuanLy_(text) { quanLy_().forEach(p => gui_(p.id, text)); }
function themNguoi_(ten, chatId) {
  const sh = SpreadsheetApp.openById(PC_ID).getSheetByName(TAB_NGUOI);
  sh.appendRow([ten, String(chatId), 'Chờ duyệt', 'Tự thêm ' + bayGio_()]);
}

// ====== CHỐNG GỬI TRÙNG ======
function daGui_() {
  const sh = SpreadsheetApp.openById(PC_ID).getSheetByName(TAB_DAGUI);
  const last = sh.getLastRow();
  return { sh, set: new Set(last > 1 ? sh.getRange(2, 1, last - 1, 1).getValues().map(r => String(r[0])) : []) };
}

// ====== THỜI GIAN ======
function bayGio_() { return Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'); }
function homNay_() { return Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy'); }
function ngay_(v) { // trả 'dd/MM/yyyy' từ Date hoặc chuỗi bắt đầu bằng ngày
  if (v instanceof Date) return Utilities.formatDate(v, TZ, 'dd/MM/yyyy');
  const m = String(v || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  return m ? ('0' + m[1]).slice(-2) + '/' + ('0' + m[2]).slice(-2) + '/' + m[3] : '';
}
function soNgay_(ddmmyyyy) { const [d, m, y] = ddmmyyyy.split('/').map(Number); return Date.UTC(y, m - 1, d) / 864e5; }
function tien_(v) { const n = typeof v === 'number' ? v : Number(String(v || '').replace(/[^\d-]/g, '')); return isNaN(n) ? 0 : n; }
function vnd_(n) { return Math.round(n).toLocaleString('vi-VN') + 'đ'; }

// ====== ĐỌC TIN ZALO (mỗi phút) ======
function docTinZalo() {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    let kq;
    try { kq = goiApi_('getUpdates', { timeout: 25 }); } catch (e) { Logger.log(e); return; }
    if (!kq) return;
    const ds = Array.isArray(kq) ? kq : [kq];
    const props = PropertiesService.getScriptProperties();
    const daXuLy = JSON.parse(props.getProperty('MSG_IDS') || '[]');
    ds.forEach(u => {
      const msg = u.message || (u.result && u.result.message);
      if (!msg || !msg.chat) return;
      const mid = String(msg.message_id || (msg.chat.id + '_' + msg.date));
      if (daXuLy.indexOf(mid) >= 0) return;
      daXuLy.push(mid);
      try { xuLyTin_(msg); } catch (e) { Logger.log(e); gui_(msg.chat.id, '⚠️ Lỗi: ' + e.message); }
    });
    props.setProperty('MSG_IDS', JSON.stringify(daXuLy.slice(-300)));
  } finally { lock.releaseLock(); }
}

const HD_CHUNG = 'Lệnh:\n/viec – việc của tôi\n/dang <số> – đang làm việc số đó\n/xong <số> <link> – nộp việc\n/id – xem mã Zalo của tôi';
const HD_QL = '\n\nLệnh quản lý:\n/viecanh – các việc khách đang chờ anh\n/lenh <nội dung> – thêm lệnh cho NV quét FB (Cả 2)\n/lenh C: <nội dung> hoặc /lenh S: <nội dung> – lệnh cho 1 ních\n/tongket – tổng kết hôm nay\n/media – việc Media chưa xong\n/giao <Người nhận> | <việc> | <hạn dd/mm> – giao việc Media\n/duyet <số> – duyệt việc Media\n/sua <số> <góp ý> – trả việc về sửa';

function xuLyTin_(msg) {
  const chatId = String(msg.chat.id);
  const ten = (msg.from && (msg.from.display_name || msg.from.name)) || 'Không tên';
  const text = String(msg.text || '').trim();
  let p = nguoi_(chatId);
  if (!p) {
    themNguoi_(ten, chatId);
    gui_(chatId, 'Chào ' + ten + '! Bot Ztech đã ghi nhận bạn. Chờ quản lý cấp quyền nhé.');
    guiQuanLy_('👤 Người mới nhắn bot: ' + ten + ' (mã ' + chatId + '). Điền Vai trò trong tab "' + TAB_NGUOI + '".');
    return;
  }
  if (p.vaiTro === 'Chờ duyệt' || !p.vaiTro) { gui_(chatId, 'Bạn chưa được cấp quyền. Báo quản lý nhé.'); return; }
  const laQL = p.vaiTro === 'Quản lý';
  const [lenh, ...phan] = text.split(/\s+/);
  const conLai = text.slice(lenh.length).trim();

  switch ((lenh || '').toLowerCase()) {
    case '/id': return gui_(chatId, 'Mã Zalo: ' + chatId + '\nVai trò: ' + p.vaiTro);
    case '/viec': return gui_(chatId, dsViecMedia_(r => khop_(r[GV.NHAN], p), true) || 'Bạn không có việc nào đang mở 👍');
    case '/dang': return capNhatViec_(p, phan[0], 'Đang làm', '');
    case '/xong': return capNhatViec_(p, phan[0], 'Xong (chờ duyệt)', phan.slice(1).join(' '));
  }
  if (!laQL) return gui_(chatId, HD_CHUNG);

  switch ((lenh || '').toLowerCase()) {
    case '/viecanh': return gui_(chatId, viecAnh_(false).text || 'Không có việc nào đang chờ anh 👍');
    case '/tongket': return gui_(chatId, tongKet_());
    case '/media': return gui_(chatId, dsViecMedia_(() => true, true) || 'Media không còn việc mở 👍');
    case '/lenh': return themLenh_(chatId, conLai);
    case '/giao': return giaoViec_(chatId, conLai);
    case '/duyet': return duyetViec_(chatId, phan[0], 'Đã duyệt', '');
    case '/sua': return duyetViec_(chatId, phan[0], 'Cần sửa', phan.slice(1).join(' '));
    default: return gui_(chatId, HD_CHUNG + HD_QL);
  }
}

// ====== ZTECH PC: VIỆC KHÁCH ĐANG CHỜ ANH ======
function laViecAnh_(r) {
  const tt = String(r[BC.TT] || ''), loai = String(r[BC.LOAI] || '');
  return /^Chờ anh/i.test(tt) || /🔥|⚠️ LỖI/.test(loai) && !/^(Bỏ qua|Đã)/i.test(tt);
}
function viecAnh_(chiMoi) {
  const sh = SpreadsheetApp.openById(PC_ID).getSheetByName('Báo cáo');
  const v = sh.getDataRange().getValues().slice(1);
  const hn = homNay_();
  const dg = chiMoi ? daGui_() : null;
  const moi = [], khoa = [];
  v.forEach(r => {
    if (!r[BC.MA] || !laViecAnh_(r)) return;
    if (ngay_(r[BC.TG]) !== hn) return;
    const k = [r[BC.MA], r[BC.TG], r[BC.TT]].join('|');
    if (dg && dg.set.has(k)) return;
    khoa.push(k);
    moi.push('• ' + r[BC.MA] + ' – ' + r[BC.LOAI] + '\n  Khách: ' + r[BC.NGUOI] + ' | ' + String(r[BC.MON]).slice(0, 120) +
      '\n  ' + String(r[BC.DEXUAT]).slice(0, 300) + '\n  ' + r[BC.LINK]);
  });
  if (dg && khoa.length) dg.sh.getRange(dg.sh.getLastRow() + 1, 1, khoa.length, 2).setValues(khoa.map(k => [k, bayGio_()]));
  return { text: moi.length ? '🔔 VIỆC ANH (' + moi.length + ')\n' + moi.join('\n\n') : '', so: moi.length };
}
function baoViecAnh() { // mỗi 5 phút: chỉ báo việc MỚI
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try { const kq = viecAnh_(true); if (kq.so) guiQuanLy_(kq.text); } finally { lock.releaseLock(); }
}

function themLenh_(chatId, noiDung) {
  if (!noiDung) return gui_(chatId, 'Cú pháp: /lenh <nội dung>  hoặc  /lenh C: <nội dung>');
  let giaoCho = 'Cả 2';
  const m = noiDung.match(/^([CS])\s*:\s*/i);
  if (m) { giaoCho = m[1].toUpperCase() === 'C' ? 'Quét FB - ních chính' : 'Quét FB - ních sale'; noiDung = noiDung.slice(m[0].length); }
  const sh = SpreadsheetApp.openById(PC_ID).getSheetByName('Lệnh QL');
  const maCu = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues().map(r => Number(String(r[0]).replace(/\D/g, '')) || 0);
  const ma = 'L' + (Math.max(0, ...maCu) + 1);
  sh.appendRow([ma, bayGio_(), giaoCho, noiDung + ' (anh Phước gửi qua Zalo)', 'Đến khi xong', 'Mới']);
  gui_(chatId, '✅ Đã thêm lệnh ' + ma + ' cho ' + giaoCho + '. NV đọc ở đầu lượt quét tới.');
}

function tongKet_() {
  const hn = homNay_(), out = ['📊 TỔNG KẾT ' + hn];
  // Bán hàng hôm nay
  try {
    const so = SpreadsheetApp.openById(LAI_ID).getSheetByName('Sổ bán hàng').getDataRange().getValues().slice(1)
      .filter(r => ngay_(r[0]) === hn);
    const dt = so.reduce((s, r) => s + tien_(r[7]), 0), lai = so.reduce((s, r) => s + tien_(r[9]), 0);
    out.push('💰 Bán: ' + so.length + ' món | Doanh thu ' + vnd_(dt) + ' | Lãi gộp ' + vnd_(lai));
  } catch (e) { out.push('💰 (không đọc được Sổ bán hàng)'); }
  // Tổng kết của NV quét FB
  try {
    const tk = SpreadsheetApp.openById(PC_ID).getSheetByName('Tổng kết ngày').getDataRange().getValues().slice(1)
      .filter(r => ngay_(r[0]) === hn).pop();
    if (tk) out.push('🛒 FB: ' + tk[1] + ' lượt quét | Cơ hội bán: ' + String(tk[4]).slice(0, 80) + ' | Đã cmt: ' + String(tk[5]).slice(0, 40) +
      ' | Khách trả lời: ' + String(tk[7]).slice(0, 60) + (tk[8] ? '\n📝 ' + String(tk[8]).slice(0, 700) : ''));
    else out.push('🛒 FB: NV chưa ghi Tổng kết ngày hôm nay.');
  } catch (e) {}
  const va = viecAnh_(false);
  out.push('🔔 Việc anh còn treo hôm nay: ' + va.so);
  // Media
  try {
    const v = SpreadsheetApp.openById(MEDIA_ID).getSheetByName('Giao việc').getDataRange().getValues().slice(1).filter(r => r[GV.VIEC]);
    const mo = v.filter(r => !/^(Xong|Đã duyệt)/i.test(String(r[GV.TT])));
    const tre = mo.filter(r => ngay_(r[GV.HAN]) && soNgay_(ngay_(r[GV.HAN])) < soNgay_(hn));
    const choDuyet = v.filter(r => /^Xong/i.test(String(r[GV.TT])));
    out.push('🎬 Media: ' + mo.length + ' việc mở, ' + tre.length + ' trễ hạn, ' + choDuyet.length + ' chờ anh duyệt.');
  } catch (e) {}
  return out.join('\n');
}
function tongKetToi() { guiQuanLy_(tongKet_()); }

// ====== ZTECH MEDIA: GIAO VIỆC ======
function khop_(nguoiNhan, p) { // "Content" khớp vai trò Content; tên riêng khớp tên Zalo
  const n = String(nguoiNhan || '').toLowerCase();
  return n && (n === p.vaiTro.toLowerCase() || n === p.ten.toLowerCase() || n === 'cả team');
}
function dsViecMedia_(loc, chiMo) {
  const sh = SpreadsheetApp.openById(MEDIA_ID).getSheetByName('Giao việc');
  const v = sh.getDataRange().getValues();
  const hn = homNay_(), out = [];
  for (let i = 1; i < v.length; i++) {
    const r = v[i]; if (!r[GV.VIEC] || !loc(r)) continue;
    const tt = String(r[GV.TT] || 'Chưa làm');
    if (chiMo && /^(Đã duyệt)/i.test(tt)) continue;
    const han = ngay_(r[GV.HAN]);
    const tre = han && !/^Xong/i.test(tt) && soNgay_(han) < soNgay_(hn) ? ' ⏰TRỄ' : (han === hn ? ' ⚡hôm nay' : '');
    out.push('#' + (i + 1) + ' [' + tt + '] ' + r[GV.VIEC] + ' – ' + r[GV.NHAN] + (han ? ' – hạn ' + han : '') + tre +
      (r[GV.CHITIET] ? '\n   ' + String(r[GV.CHITIET]).slice(0, 250) : '') + (/^Cần sửa/.test(tt) && r[GV.GHICHU] ? '\n   ✍️ ' + r[GV.GHICHU] : ''));
  }
  return out.length ? '🎬 VIỆC MEDIA (' + out.length + ')\n' + out.join('\n') + '\n\nNộp: /xong <số> <link>' : '';
}
function capNhatViec_(p, soDong, trangThai, link) {
  const d = Number(String(soDong || '').replace('#', ''));
  if (!d || d < 2) return gui_(p.id, 'Cú pháp: ' + (trangThai === 'Đang làm' ? '/dang 5' : '/xong 5 https://link-bai'));
  const sh = SpreadsheetApp.openById(MEDIA_ID).getSheetByName('Giao việc');
  const r = sh.getRange(d, 1, 1, 9).getValues()[0];
  if (!r[GV.VIEC]) return gui_(p.id, 'Không có việc số ' + d);
  if (!khop_(r[GV.NHAN], p) && p.vaiTro !== 'Quản lý') return gui_(p.id, 'Việc #' + d + ' không phải của bạn.');
  sh.getRange(d, GV.TT + 1).setValue(trangThai);
  if (link) sh.getRange(d, GV.KQ + 1).setValue(link + ' (' + bayGio_() + ')');
  gui_(p.id, '✅ #' + d + ' → ' + trangThai);
  if (trangThai.indexOf('Xong') === 0) guiQuanLy_('📥 ' + p.ten + ' nộp việc #' + d + ': ' + r[GV.VIEC] + (link ? '\n' + link : '') + '\nDuyệt: /duyet ' + d + '   Trả sửa: /sua ' + d + ' <góp ý>');
}
function duyetViec_(chatId, soDong, trangThai, gopY) {
  const d = Number(String(soDong || '').replace('#', ''));
  if (!d || d < 2) return gui_(chatId, 'Cú pháp: /duyet 5  hoặc  /sua 5 <góp ý>');
  const sh = SpreadsheetApp.openById(MEDIA_ID).getSheetByName('Giao việc');
  const r = sh.getRange(d, 1, 1, 9).getValues()[0];
  if (!r[GV.VIEC]) return gui_(chatId, 'Không có việc số ' + d);
  sh.getRange(d, GV.TT + 1).setValue(trangThai);
  if (gopY) sh.getRange(d, GV.GHICHU + 1).setValue(gopY);
  gui_(chatId, '✅ #' + d + ' → ' + trangThai);
  danhBa_().filter(p => khop_(r[GV.NHAN], p)).forEach(p =>
    gui_(p.id, (trangThai === 'Đã duyệt' ? '👍 Việc #' + d + ' đã được duyệt: ' : '✍️ Việc #' + d + ' cần sửa: ') + r[GV.VIEC] + (gopY ? '\nGóp ý: ' + gopY : '')));
}
function giaoViec_(chatId, noiDung) {
  const [nhan, viec, han] = noiDung.split('|').map(s => (s || '').trim());
  if (!nhan || !viec) return gui_(chatId, 'Cú pháp: /giao Content | Viết 2 kịch bản tập 3 | 02/12');
  let hanDay = han;
  if (han && /^\d{1,2}\/\d{1,2}$/.test(han)) hanDay = han + '/' + Utilities.formatDate(new Date(), TZ, 'yyyy');
  const sh = SpreadsheetApp.openById(MEDIA_ID).getSheetByName('Giao việc');
  sh.appendRow([homNay_(), nhan, '', viec, '', hanDay || '', 'Chưa làm', '', '']);
  const d = sh.getLastRow();
  gui_(chatId, '✅ Đã giao #' + d + ' cho ' + nhan);
  danhBa_().filter(p => khop_(nhan, p)).forEach(p => gui_(p.id, '📌 Việc mới #' + d + ': ' + viec + (hanDay ? '\nHạn: ' + hanDay : '') + '\nBắt đầu: /dang ' + d + '   Nộp: /xong ' + d + ' <link>'));
}

// ====== LỊCH CỐ ĐỊNH ======
function chaoSang() { // 8h: mỗi người nhận việc của mình; quản lý nhận tổng quan
  danhBa_().forEach(p => {
    if (p.vaiTro === 'Quản lý') {
      const va = viecAnh_(false);
      gui_(p.id, '☀️ Chào anh! ' + (dsViecMedia_(() => true, true) || 'Media không còn việc mở.') + (va.so ? '\n\n' + va.text : ''));
    } else if (p.vaiTro && p.vaiTro !== 'Chờ duyệt') {
      const t = dsViecMedia_(r => khop_(r[GV.NHAN], p), true);
      if (t) gui_(p.id, '☀️ Chào ' + p.ten + '! Việc hôm nay:\n' + t);
    }
  });
}
function nhacHan() { // 16h: nhắc việc đến hạn hôm nay / trễ hạn
  const hn = homNay_();
  const loc = r => { const h = ngay_(r[GV.HAN]); const tt = String(r[GV.TT]); return h && !/^(Xong|Đã duyệt)/i.test(tt) && soNgay_(h) <= soNgay_(hn); };
  danhBa_().forEach(p => {
    if (p.vaiTro === 'Quản lý') { const t = dsViecMedia_(loc, true); if (t) gui_(p.id, '⏰ Việc Media đến hạn/trễ hạn:\n' + t); }
    else if (p.vaiTro && p.vaiTro !== 'Chờ duyệt') { const t = dsViecMedia_(r => loc(r) && khop_(r[GV.NHAN], p), true); if (t) gui_(p.id, '⏰ Nhắc hạn:\n' + t); }
  });
}

// Chạy tay để thử: gửi tổng kết ngay cho Quản lý
function thuGuiTongKet() { tongKetToi(); }
