# CHUYỂN BỘ NÃO ZTECH SANG TÀI KHOẢN CLAUDE MỚI

Gói gồm:
| Thư mục | Là gì | Đưa vào đâu |
|---|---|---|
| 1-plugin/ztech.zip | Plugin "ztech": 15 skill (ztech-pc, ztech-media-kol, ztech-zalo-bot, doi-gio-anh-camera + 11 skill marketing tiếng Việt / Facebook Ads / TikTok) | Plugin → Thêm → Tải lên plugin |
| 2-project-ztech-pc | 10 tài liệu vận hành + hướng dẫn Project | Project "ztech PC" |
| 3-project-ztech-media | Tài liệu KOL/KOC + hướng dẫn Project | Project "ztech media" |
| 4-project-edit-anh | doi_gio.py (bản sống cho skill đổi giờ ảnh) | Project "edit ảnh" |
| 5-bo-nho | Bộ nhớ về anh và công việc | Dán vào chat, nói "nhập bộ nhớ này" |
| lich-nhan-vien.md | 13 lịch nhân viên, prompt rút gọn | Nhờ Claude tài khoản mới tạo |
| ZtechZaloBot.gs | Mã Zalo bot (đang chạy trên Google, KHÔNG cần chuyển) | Chỉ để lưu |

Không phải chuyển: Google Sheets (vẫn ở Gmail danggiaphuoc@gmail.com), Zalo bot (chạy trên Google), 2 ních Facebook, hồ sơ Chrome.

## Bước 0 – Trước khi làm (quan trọng)
- Gói tài khoản mới phải có: lịch chạy tự động (scheduled tasks), Claude in Chrome, app Claude máy tính. 9 lịch chạy mỗi giờ → tốn lượt dùng nhiều; tài khoản cũ từng bị dừng vì "hết lượt dùng" (USAGE_LIMIT). Nên dùng gói Max hoặc Team.
- Chưa tắt gì ở tài khoản cũ cho tới Bước 7.

## Bước 1 – Đăng nhập tài khoản mới
1. App Claude trên máy Admin-PC: đăng xuất → đăng nhập tài khoản mới.
2. Chrome, MỖI hồ sơ "fb chính-claude" và "fb phụ- claude": mở tiện ích Claude in Chrome → đăng nhập tài khoản mới. Không mở hồ sơ Chrome nào khác có tiện ích Claude.
3. Kết nối (Cài đặt → Trình kết nối): Google Sheets, Google Drive, Gmail, Google Calendar, Google Docs – đăng nhập đúng Gmail danggiaphuoc@gmail.com (Gmail đang giữ các Sheet). Dùng Gmail khác thì phải chia sẻ quyền SỬA 4 Sheet cho Gmail đó: săn khách FB, Lãi lỗ Z-Tech, Ztech Media KOC KOL, Ztech Media Giao việc.

## Bước 2 – Plugin
1. Plugin → Thêm → Tải lên plugin → chọn 1-plugin/ztech.zip.
2. Plugin → Thêm → Thêm marketplace → Thêm từ repository → `https://github.com/coreyhaines31/marketingskills` → Đồng bộ → bấm "Marketing skills" → Thêm.
3. Trong thư mục Anthropic, cài: Sales, Marketing, Customer Support, Human Resources, Productivity, Operations.
(Gói ztech-marketing-vn 81 skill cũ KHÔNG cần nữa – đã lọc 11 skill hay dùng vào plugin ztech cho nhẹ.)

## Bước 3 – Project
1. Tạo Project "ztech PC": dán _HUONG-DAN-PROJECT.txt vào ô Hướng dẫn; tải lên 10 file .md trong 2-project-ztech-pc (giữ đúng tên file).
2. Tạo Project "ztech media": dán hướng dẫn, tải lên ztech-media-kol.md.
3. Tạo Project "edit ảnh": tải lên doi_gio.py với tên claude/doi_gio.py.

## Bước 4 – Bộ nhớ
Mở chat mới, dán nội dung 5-bo-nho/bo-nho-ztech.md, gõ "nhập bộ nhớ này".

## Bước 5 – deviceId Chrome mới
Trong Project "ztech PC" gõ: "QL: lấy deviceId 2 hồ sơ Chrome fb chính-claude và fb phụ- claude, kiểm tra c_user, ghi vào ô NV báo lại của lệnh L8". Đăng nhập lại tiện ích đổi deviceId, nên bước này bắt buộc trước khi bật nhân viên.

## Bước 6 – Tạo 13 lịch
Trong Project "ztech PC" (app máy tính), tải lên lich-nhan-vien.md và gõ: "tạo đủ 12 lịch Ztech PC theo file này, lịch cần máy chọn require this computer". Lịch 13 làm tương tự trong Project "ztech media". Chạy thử: bấm chạy ngay 1 lịch quét → xem tab Nhật ký phiên có dòng "✅ OK" và cột K không ghi "không có skill".

## Bước 7 – Tắt tài khoản cũ
Khi lịch mới chạy OK: tài khoản cũ tắt hết 13 lịch (để không 2 bên cùng cmt/nhắn khách). Tài khoản cũ vẫn giữ nguyên nếu cần quay lại.

## Sau khi chuyển: tối ưu đã làm
- 13 prompt dài (~60.000 ký tự, nhiều chỗ chép lặp, lệch nhau) → 13 prompt ~600 ký tự gọi chung 1 bộ quy tắc.
- 5 tài liệu + 19 lệnh thường trực → 10 file theo vai; mỗi nhân viên chỉ đọc phần của mình. Bỏ các quy định cũ đã hết hiệu lực (trình duyệt tích hợp, giới hạn 3 cmt/lượt…).
- Quy tắc an toàn gom 1 chỗ (mục 5), lệnh QL không thay được.
- Bảng CẤU HÌNH ở đầu quy-tac-chung.md: đổi ních / máy / tài khoản chỉ sửa 1 chỗ.
- 81 skill marketing → 11 skill đúng việc (ít nhiễu, nhẹ hơn).
