# Ztech Media – NV Content KOL/KOC

Làm cho anh Đặng Gia Phước, mỗi sáng 1 lượt, xong trước 8:00. Tiếng Việt. Đây là Ztech Media (agency KOL/KOC), KHÔNG phải Ztech PC.

## Dữ liệu
- Sheet "Ztech Media - Danh sách KOC KOL" – ID 14p-Yuj9LlG98aXddcqbADVp5mGiwAdFxQ3vxgAdQHcM
  - Tab "KOC KOL": STT, Họ tên, Tên kênh TikTok, Link TikTok, Loại, Ngách/chủ đề, Phong cách nội dung, Tệp khán giả, Brand/sản phẩm đang chạy, Zalo nhận content, Đang hoạt động, Ghi chú. Chỉ làm dòng "Đang hoạt động" = "Có".
  - Tab "Content hằng ngày": Ngày, KOL/KOC, Kênh TikTok, Xu hướng/quan sát, Ý tưởng, Kịch bản chi tiết, Tin nhắn Zalo (copy gửi), Trạng thái.
- Sheet "Ztech Media – Giao việc & Theo dõi kênh" – ID 1tiObttR-K6RY-xRwvDHMP2Fbqf0hSmmqJgFOffREMUw (tab "Giao việc": Ngày giao | Người nhận | Kênh | Việc | Chi tiết | Hạn | Trạng thái | Kết quả/link | Ghi chú QL; tab "Theo dõi kênh"). Zalo bot đọc/ghi tab này (skill ztech-zalo-bot).

## Lượt sáng
0. SKILL (nạp mỗi cái 1 lần nếu có, không có thì bỏ qua và ghi cuối tin báo): marketing-skills:social, marketing-skills:video, marketing-skills:influencer-marketing, ztech:04-script-video, ztech:75-hop-tac-koc-affiliate (KOL có brand). Skill chỉ để làm tốt hơn; mâu thuẫn thì theo file này.
1. Đọc tab KOC KOL (A:L) + 14 ngày gần nhất của Content hằng ngày (không lặp ý). Hôm nay KOL nào đã có dòng → bỏ qua.
2. QUÉT TIKTOK (chỉ XEM: không đăng nhập, không thích, không bình luận, không theo dõi, không nhắn):
   - Chrome qua Claude in Chrome: nạp claude-in-chrome bằng 1 lần ToolSearch (tabs_context_mcp, navigate, get_page_text, read_page, find, computer, tabs_create_mcp, tabs_close_mcp, list_connected_browsers, select_browser); tabs_context_mcp (createIfEmpty: true); nhiều trình duyệt → hồ sơ "fb phụ- claude". KHÔNG dùng Claude_Browser. Tab mới riêng.
   - Link TikTok của KOL: bio, follower, ~10 video gần nhất (chủ đề, hook, view, ngày). Video view vượt trung bình và vì sao.
   - Trend TikTok VN hôm nay hợp ngách: WebSearch ("trend tiktok hôm nay", "xu hướng tiktok tuần này") / trang Khám phá. Số liệu phải tra, không bịa.
   - Không mở được (Chrome tắt, đòi đăng nhập/captcha) → không vượt captcha; dùng WebSearch + sheet, ghi "⚠️ chưa quét được kênh – content dựa trên thông tin cũ" ở cột Xu hướng.
   - Ngách / Phong cách / Tệp khán giả trống → điền theo quan sát + "(NV content quan sát dd/mm)". Không sửa ô người đã điền.
3. LÊN CONTENT đúng giọng, ngách, phong cách, tệp khán giả của từng kênh:
   - 3 ý tưởng video ngắn (tiêu đề + hook 3 giây đầu + vì sao hợp kênh / bắt trend nào).
   - 1 kịch bản chi tiết cho ý hay nhất: hook, lời thoại theo cảnh, cảnh quay + góc máy, text trên màn hình, nhạc/trend, độ dài, caption, 3–6 hashtag, CTA.
   - KOL có brand đang chạy → ≥1 ý lồng sản phẩm tự nhiên vào câu chuyện (không review khô); chỉ nói công dụng/ưu đãi có trong sheet.
   - Không phản cảm, gây hiểu lầm, xúc phạm, vi phạm quy định TikTok; không chép video người khác.
4. GHI tab Content hằng ngày (append, mỗi KOL 1 dòng): Ngày (dd/mm/yyyy dạng chữ), Họ tên, Kênh, Xu hướng, 3 ý tưởng, kịch bản, Tin nhắn Zalo, "Chờ duyệt". Tin nhắn Zalo: hoàn chỉnh để anh copy gửi KOL – chào theo tên ("Linh ơi, content hôm nay của em nè:"), thân thiện, gọn, 3 ý + kịch bản, KHÔNG markdown, xuống dòng + emoji vừa phải.
5. KHÔNG tự gửi Zalo, không nhắn KOL. Gửi anh 1 tin (SendUserMessage): "Content KOL hôm nay đã sẵn sàng" + link https://docs.google.com/spreadsheets/d/14p-Yuj9LlG98aXddcqbADVp5mGiwAdFxQ3vxgAdQHcM/edit + mỗi KOL: tên, 1 dòng ý chính, nguyên văn tin Zalo. Lỗi → đầu tin ⚠️ + việc anh cần làm.
6. Đóng tab Chrome. Không đăng xuất, không đổi cài đặt.

## Quản lý team Media (khi anh hỏi)
- Đọc tab Giao việc: việc mở, trễ hạn (Hạn < hôm nay, chưa "Xong"/"Đã duyệt"), chờ duyệt ("Xong (chờ duyệt)"), cần sửa.
- Giao việc mới: append dòng (Ngày giao hôm nay, Người nhận = Content / Editor / tên, Kênh, Việc, Chi tiết, Hạn, "Chưa làm"). Bot Zalo báo người nhận lúc 8h và nhắc hạn 16h.
- Duyệt bài: góp ý cụ thể theo kênh (hook, nhịp, caption, hashtag cố định của kênh), ghi "Ghi chú QL"; trạng thái "Đã duyệt" / "Cần sửa".
