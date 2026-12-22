# SQL Exam Studio

Ứng dụng web thực hành và luyện thi T-SQL chạy hoàn toàn cục bộ trên trình duyệt bằng `sql.js` (WebAssembly) và Monaco Editor, giúp sinh viên ôn tập môn Cơ sở dữ liệu mà không cần cài đặt SQL Server.

**Dùng trực tiếp trên web:** https://di4rk.github.io/sql-exam-studio/

## Mục tiêu ôn thi

Dự án được xây dựng để phục vụ việc tự học và luyện giải đề thực hành Cơ sở dữ liệu:

- Làm quen quy trình viết, kiểm tra cấu trúc bảng (`DDL`), ràng buộc (`CHECK`), `TRIGGER` và truy vấn dữ liệu (`DQL`/`DML`) ngay trong trình duyệt.
- Luyện tập trọn vẹn các dạng bài thường gặp trong đề thi thực hành 75 phút:
  1. Tạo cơ sở dữ liệu, khai báo khóa chính và khóa ngoại.
  2. Hiện thực ràng buộc toàn vẹn bằng `CHECK` và `TRIGGER` kiểm tra điều kiện liên bảng.
  3. Truy vấn `JOIN` kết hợp lọc theo năm/tháng/quý (`YEAR`, `MONTH`, `DATEPART(QUARTER, ...)`).
  4. Thống kê tổng hợp bằng `LEFT JOIN`, `GROUP BY`, `COUNT`/`SUM` và `ORDER BY`.
  5. Phép toán tập hợp giao và hiệu (`INTERSECT`, `EXCEPT`, `NOT IN`).
  6. Truy vấn lồng nhau với `TOP N WITH TIES` và tìm giá trị cực trị.
  7. Phép chia quan hệ bằng `NOT EXISTS ... NOT EXISTS`.

## Bộ đề ôn luyện (13 bộ đề, 118 câu)

1. **Bài tập nền tảng T-SQL (`QLCUAHANG`)**: 12 câu đi từ `CREATE TABLE`, `ALTER TABLE` (`ADD`/`ALTER COLUMN`/`DROP COLUMN`), `CHECK`, `TRIGGER`, `UPDATE` đến truy vấn cơ bản và phép chia.
2. **Đề thi thử do sinh viên chia sẻ (2 đề)**: gắn nhãn `Sinh viên chia sẻ` trên giao diện gồm `Đề Chia Sẻ 01` (`QLRESORT`, 90 phút, 9 câu) và `Đề Chia Sẻ 02` (`QLBenCang`, 60 phút, 7 câu) kèm dữ liệu mẫu biên soạn mới để chạy kiểm thử tự động.
3. **Bộ 10 đề thi thử 75 phút**: mỗi đề gồm 6 quan hệ và 9 câu hỏi chuẩn cấu trúc đề thực hành trên các miền bài toán thực tế (`QLTHUVIEN`, `QLBENHVIEN`, `QLRAPPHIM`, `QLCHUYENBAY`, `QLGYM`, `QLNHAHANG`, `QLKHOAHOC`, `QLGIAOHANG`, `QLCONCERT`, `QLXEMAY`).

## Chế độ học tập và phím tắt

- **Chế độ Ôn tập**: làm bài tự do, có nút xem đáp án gợi ý và đối chiếu bảng kết quả mong đợi khi truy vấn chưa khớp.
- **Chế độ Thi thử (75 phút)**: đồng hồ đếm ngược, toàn màn hình và bộ đếm rời màn hình `Focus Monitor 0/3` giúp rèn phản xạ làm bài dưới áp lực thời gian.
- **Phím tắt**: `Ctrl + Enter` (thực thi toàn bộ hoặc đoạn mã đang bôi đen), `Ctrl + S` (lưu nháp vào `localStorage`), `Ctrl + K` (tìm nhanh đề thi và trang).
- Hỗ trợ xuất bài làm dạng `.sql` hoặc `.zip` (`JSZip`), chuyển đổi giao diện Dark/Light và ngôn ngữ `VI`/`EN`.

## Cách cài đặt và chạy

### Yêu cầu môi trường

- Node.js phiên bản `>= 18` (khuyến nghị `20+` hoặc `22+`) và `npm`.

### Các bước cài đặt

1. Clone repository về máy:

```bash
git clone https://github.com/Di4rk/sql-exam-studio.git
cd sql-exam-studio
```

2. Cài đặt thư viện phụ thuộc:

```bash
npm install
```

3. Chạy ứng dụng ở chế độ phát triển:

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:5173/`.

### Kiểm tra và đóng gói

- Kiểm thử tự động toàn bộ câu truy vấn và cập nhật (`DQL`/`DML`) trên cả 11 bộ đề bằng `sql.js`:

```bash
node scripts/verify-exams.mjs
```

- Kiểm tra TypeScript và đóng gói bản production:

```bash
npm run build
```

## Miễn trừ trách nhiệm và bản quyền

- Dự án phát hành theo giấy phép **MIT** ([LICENSE](./LICENSE)) phục vụ mục đích học tập và tự ôn luyện cá nhân.
- Toàn bộ bộ đề và dữ liệu mẫu trong repository này đều được tự biên soạn hoàn toàn độc lập; không chứa đề thi chính thức, tài khoản cá nhân hay tài sản sở hữu trí tuệ của bất kỳ cá nhân hoặc tổ chức giáo dục nào.
