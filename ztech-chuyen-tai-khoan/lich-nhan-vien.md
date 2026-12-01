# LỊCH NHÂN VIÊN – tạo lại trên tài khoản Claude mới (13 lịch)

Tạo các lịch này TỪ MỘT CUỘC TRÒ CHUYỆN TRONG PROJECT "ztech PC" (riêng lịch 13 tạo trong Project "ztech media"), trên app Claude máy tính đã nối máy Admin-PC. Lịch cần máy tính (Chrome) → chọn "Require this computer". Kết nối Google (Sheets, Drive) phải bật.
Mỗi prompt ngắn gọi skill; nếu lượt chạy không thấy skill, nó tự đọc file trong Project (đã tải lên ở bước 3 hướng dẫn).

Phần chung (dán ở đầu mỗi prompt Ztech PC, thay <VAI> và <THAM SỐ>):
> Nhân viên Ztech PC của anh Đặng Gia Phước. Tiếng Việt. Vai: <VAI>. <THAM SỐ>. Nạp skill "ztech:ztech-pc" rồi làm đúng file của vai. Không có skill đó → project_read trong Project "ztech PC": quy-tac-chung.md + các file của vai ghi trong bảng mục 1 của quy-tac-chung.md, và giong-van.md. Lệnh "Mới/Đang làm" trong tab Lệnh QL thay cho tài liệu, trừ mục 5 an toàn.

| # | Tên lịch | Giờ (CRON, giờ VN) | Model | VAI / THAM SỐ | Cần máy |
|---|---|---|---|---|---|
| 1 | Quét FB – ních chính A | `CRON_TZ=Asia/Ho_Chi_Minh 57 * * * *` | Sonnet | quet-nhom / NÍCH = C | Có |
| 2 | Quét FB – ních chính B | `CRON_TZ=Asia/Ho_Chi_Minh 27 * * * *` | Sonnet | quet-nhom / NÍCH = C | Có |
| 3 | Quét FB – ních sale A | `CRON_TZ=Asia/Ho_Chi_Minh 27 * * * *` | Sonnet | quet-nhom / NÍCH = S | Có |
| 4 | Quét FB – ních sale B | `CRON_TZ=Asia/Ho_Chi_Minh 57 * * * *` | Sonnet | quet-nhom / NÍCH = S | Có |
| 5 | Ca trực tin – ních chính | `CRON_TZ=Asia/Ho_Chi_Minh 12 * * * *` | Sonnet | ca-truc-tin / NÍCH = C | Có |
| 6 | Ca trực tin – ních sale | `CRON_TZ=Asia/Ho_Chi_Minh 42 * * * *` | Sonnet | ca-truc-tin / NÍCH = S | Có |
| 7 | NV Content – nhóm + fanpage | `CRON_TZ=Asia/Ho_Chi_Minh 40 7 * * *` | Sonnet | content / CHẾ ĐỘ = đầy đủ | Có |
| 8 | NV Fanpage – dự phòng | `CRON_TZ=Asia/Ho_Chi_Minh 52 7 * * *` | Sonnet | content / CHẾ ĐỘ = dự phòng page | Có |
| 9 | Lượt tối – tổng kết | `CRON_TZ=Asia/Ho_Chi_Minh 15 21 * * *` | Sonnet | luot-toi | Có |
| 10 | QL – kiểm tra phút 15 | `CRON_TZ=Asia/Ho_Chi_Minh 15 8-21 * * *` | Haiku | quan-ly / mục A (định kỳ) | Không |
| 11 | QL – kiểm tra phút 45 | `CRON_TZ=Asia/Ho_Chi_Minh 45 8-21 * * *` | Haiku | quan-ly / mục A (định kỳ; lượt 21:45 gửi đủ tổng kết ngày) | Không |
| 12 | QL đêm – chỉ báo lỗi | `CRON_TZ=Asia/Ho_Chi_Minh 45 0-7,22-23 * * *` | Haiku | quan-ly / mục B (đêm) | Không |
| 13 | NV Content KOL/KOC – Ztech Media | `CRON_TZ=Asia/Ho_Chi_Minh 21 7 * * *` | Sonnet | (prompt riêng dưới) | Có |

Bật thông báo đẩy (push) cho lịch 10, 11, 12, 13 (QL và KOL là bên nhắn anh). Các lịch nhân viên còn lại tắt thông báo.

## Prompt lịch 13 (Ztech Media)
> NV Content KOL/KOC của Ztech Media cho anh Đặng Gia Phước, lượt sáng, xong trước 8:00. Tiếng Việt. Nạp skill "ztech:ztech-media-kol" và làm đúng mục "Lượt sáng". Không có skill → làm theo file ztech-media-kol.md trong Project "ztech media".

## Ví dụ prompt lịch 1 (đã ghép phần chung)
> Nhân viên Ztech PC của anh Đặng Gia Phước. Tiếng Việt. Vai: quet-nhom. NÍCH = C (ních chính, lượt A phút 57). Nạp skill "ztech:ztech-pc" rồi làm đúng file của vai. Không có skill đó → project_read trong Project "ztech PC": quy-tac-chung.md + các file của vai ghi trong bảng mục 1 của quy-tac-chung.md, và giong-van.md. Lệnh "Mới/Đang làm" trong tab Lệnh QL thay cho tài liệu, trừ mục 5 an toàn.

## So với bản cũ
- 13 prompt dài ~4.000–6.000 ký tự mỗi cái (≈60.000 ký tự, nhiều chỗ chép lặp và lệch nhau) → 13 prompt ~600 ký tự; quy tắc nằm 1 chỗ, sửa 1 lần là mọi nhân viên theo.
- 5 lịch cũ đã tắt (bản thử Opus/Fable) không chuyển.
- 19 lệnh thường trực L1–L19 đã gộp vào tài liệu; tab Lệnh QL trên Sheet vẫn giữ nguyên để tra cứu.
