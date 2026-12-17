import { BookOpen, CheckCircle2, ShieldAlert, Terminal } from 'lucide-react';
import { SQL_ERROR_GUIDE } from '../data';
import { useApp } from '../context/AppContext';
import { PortalLayout } from '../components/PortalLayout';

export function HandbookPage() {
  const { t } = useApp();

  return (
    <PortalLayout breadcrumb={t('Sinh viên / Sổ tay thực hành SQL', 'Students / SQL Handbook')}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {t('Sổ tay hướng dẫn thực hành SQL', 'SQL Exam Studio Handbook')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t(
                'Hướng dẫn phím tắt, cách đọc kết quả DDL/DQL, chế độ luyện tập 75 phút và tra cứu lỗi SQL.',
                'Shortcuts, DDL/DQL evaluation rules, 75-minute practice mode, and SQL troubleshooting.'
              )}
            </p>
          </div>
        </div>

        {/* Comparison Table */}
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="text-base font-semibold">
            1. {t('So sánh Chế độ Ôn tập và Chế độ Thi thử (75 phút)', 'Practice vs. Timed Exam Mode')}
          </h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-secondary/50">
                  <th className="px-4 py-2.5 font-semibold">Tiêu chí</th>
                  <th className="px-4 py-2.5 font-semibold">Ôn tập (Practice Mode)</th>
                  <th className="px-4 py-2.5 font-semibold">Thi thử (Timed Mode - 75 phút)</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                <tr>
                  <td className="px-4 py-2.5 font-medium">Thời gian làm bài</td>
                  <td className="px-4 py-2.5 text-muted-foreground">Tự do, không giới hạn thời gian.</td>
                  <td className="px-4 py-2.5 text-muted-foreground">Đồng hồ đếm ngược 75 phút, hết giờ tự động nộp.</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium">Màn hình làm bài</td>
                  <td className="px-4 py-2.5 text-muted-foreground">Cửa sổ bình thường, có nút xem đáp án gợi ý.</td>
                  <td className="px-4 py-2.5 text-muted-foreground">Chế độ toàn màn hình giúp rèn tâm lý làm bài tập trung.</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium">Focus Monitor</td>
                  <td className="px-4 py-2.5 text-muted-foreground">Tắt cảnh báo chuyển tab.</td>
                  <td className="px-4 py-2.5 text-muted-foreground">Ghi nhận số lần rời tab / thoát toàn màn hình (tối đa 3 lần).</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Shortcuts & Notes */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border bg-card p-6 space-y-3">
            <div className="flex items-center gap-2 font-semibold">
              <Terminal className="h-4 w-4 text-primary" />
              <span>2. Phím tắt & Quy tắc chấm DDL/DQL</span>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <kbd className="rounded border bg-secondary px-1.5 py-0.5 text-xs font-mono">Ctrl + Enter</kbd>{' '}
                Chạy toàn bộ code (hoặc chỉ đoạn code đang bôi đen).
              </li>
              <li>
                <kbd className="rounded border bg-secondary px-1.5 py-0.5 text-xs font-mono">Ctrl + S</kbd>{' '}
                Lưu bản nháp vào trình duyệt ngay lập tức.
              </li>
              <li className="flex items-start gap-2 pt-1">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>
                  Tên cột kết quả SELECT phân biệt chữ hoa/thường theo yêu cầu đề (ví dụ: <code>AS MaDV</code>).
                </span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                <span>
                  Nếu sửa lại câu đã nộp, nhớ bấm <strong>Nộp lại</strong> trước khi bấm <strong>Nộp bài thi</strong>.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl border bg-card p-6 space-y-3">
            <div className="font-semibold">3. Cấu trúc đề thực hành chuẩn (75 phút - 10 điểm)</div>
            <ul className="space-y-1.5 text-sm text-muted-foreground">
              <li><strong>Câu 1 (3.0đ):</strong> CREATE TABLE + Khóa chính (PK) + Khóa ngoại (FK).</li>
              <li><strong>Câu 2.1 & 2.2 (1.0đ):</strong> Ràng buộc toàn vẹn bằng CHECK Constraint.</li>
              <li><strong>Câu 2.3 (1.0đ):</strong> TRIGGER kiểm tra nghiệp vụ liên bảng (INSERT, UPDATE).</li>
              <li><strong>Câu 3.1 (1.0đ):</strong> Truy vấn JOIN kết hợp điều kiện lọc thời gian (YEAR, MONTH, DATEPART QUARTER).</li>
              <li><strong>Câu 3.2 (1.0đ):</strong> Thống kê LEFT JOIN + GROUP BY + COUNT/SUM + ORDER BY.</li>
              <li><strong>Câu 3.3 (1.0đ):</strong> Giao / Hiệu tập hợp (INTERSECT / EXCEPT / NOT IN).</li>
              <li><strong>Câu 3.4 (1.0đ):</strong> Lọc lồng nhau TOP 1 WITH TIES / MIN-MAX.</li>
              <li><strong>Câu 3.5 (1.0đ):</strong> Phép chia quan hệ (NOT EXISTS ... NOT EXISTS).</li>
            </ul>
          </div>
        </div>

        {/* SQL Error Table */}
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="text-base font-semibold">4. Tra cứu lỗi SQL thường gặp</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-secondary/50">
                  <th className="px-4 py-2.5 font-semibold">Thông báo lỗi</th>
                  <th className="px-4 py-2.5 font-semibold">Nguyên nhân</th>
                  <th className="px-4 py-2.5 font-semibold">Cách khắc phục</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {SQL_ERROR_GUIDE.map((row) => (
                  <tr key={row.error}>
                    <td className="px-4 py-2.5 font-mono text-xs text-rose-400">{row.error}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{row.cause}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{row.fix}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
