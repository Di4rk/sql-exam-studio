import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Database,
  Download,
  FileArchive,
  FileCode2,
  KeyRound,
  Maximize2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Table2,
  X,
  Zap,
} from 'lucide-react';
import { SQL_ERROR_GUIDE } from '../data';
import type { StudentSchemaSnapshot, SubmissionRecord } from '../data/types';
import { useApp } from '../context/AppContext';

export function SubmittedCodeModal({
  open,
  onClose,
  submission,
  questionTitle,
}: {
  open: boolean;
  onClose: () => void;
  submission?: SubmissionRecord;
  questionTitle: string;
}) {
  const { t } = useApp();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" onClick={onClose}>
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h2 className="text-base font-semibold">{t('Code đã nộp', 'Submitted code')}</h2>
            <p className="text-xs text-muted-foreground">{questionTitle}</p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5">
          {submission ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <span>
                  {t('Đã nộp lúc:', 'Submitted :')} {submission.submittedAt}
                </span>
              </div>
              <pre className="max-h-96 overflow-auto rounded-xl border bg-[#1e1e1e] p-4 font-mono text-xs text-zinc-100">
                {submission.code}
              </pre>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
              {t('Câu hỏi này chưa được nộp.', 'This question has not been submitted yet.')}
            </div>
          )}
        </div>

        <div className="flex justify-end border-t px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg bg-secondary px-4 py-1.5 text-sm font-medium hover:opacity-90"
          >
            {t('Đóng', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function YourSchemaModal({
  open,
  onClose,
  schema,
  onReload,
  onResetDb,
}: {
  open: boolean;
  onClose: () => void;
  schema: StudentSchemaSnapshot;
  onReload: () => void;
  onResetDb?: () => void;
}) {
  const { t } = useApp();
  const [tablesOpen, setTablesOpen] = useState(true);
  const [triggersOpen, setTriggersOpen] = useState(true);
  const [selectedDef, setSelectedDef] = useState<string | null>(null);

  if (!open) return null;

  const hasContent = schema.tables.length > 0 || schema.triggers.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" onClick={onClose}>
      <div
        className="w-full max-w-4xl overflow-hidden rounded-2xl border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-primary" />
            <h2 className="text-base font-semibold">
              {t('Lược đồ bạn đã tạo', 'Your Created Schema')}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {onResetDb && hasContent && (
              <button
                onClick={onResetDb}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 px-3 py-1.5 text-xs font-medium text-rose-400 hover:bg-rose-500/10"
              >
                {t('Xóa schema đã tạo', 'Reset practice DB')}
              </button>
            )}
            <button
              onClick={onReload}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-secondary"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              {t('Tải lại lược đồ', 'Reload schema')}
            </button>
            <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid min-h-[380px] max-h-[70vh] md:grid-cols-[1.1fr_0.9fr]">
          <div className="overflow-y-auto border-r p-4">
            {!hasContent ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                {t(
                  'Chưa có lược đồ nào. Hãy chạy câu lệnh CREATE TABLE ở câu 1.',
                  'No schema available. Execute CREATE TABLE statements first.'
                )}
              </div>
            ) : (
              <div className="space-y-3 text-xs">
                {/* Tables tree */}
                <div>
                  <button
                    onClick={() => setTablesOpen((v) => !v)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 font-semibold hover:bg-secondary"
                  >
                    <span className="flex items-center gap-1.5">
                      {tablesOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                      <Table2 className="h-3.5 w-3.5 text-primary" />
                      Tables
                    </span>
                    <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px]">
                      {schema.tables.length}
                    </span>
                  </button>

                  {tablesOpen && (
                    <div className="mt-1 space-y-2 pl-4">
                      {schema.tables.map((tbl) => (
                        <div key={tbl.name} className="rounded-lg border bg-background/50 p-2.5">
                          <div className="flex items-center justify-between font-semibold text-foreground">
                            <span>{tbl.name}</span>
                            <span className="text-[11px] text-muted-foreground">
                              {tbl.columns.length} cols
                            </span>
                          </div>
                          <div className="mt-1.5 space-y-1 pl-2">
                            {tbl.columns.map((c) => (
                              <div key={c.name} className="flex items-center justify-between font-mono text-[11px]">
                                <span className="flex items-center gap-1.5">
                                  {c.pk && <KeyRound className="h-3 w-3 text-amber-400" />}
                                  <span>{c.name}</span>
                                </span>
                                <span className="text-muted-foreground">{c.type}</span>
                              </div>
                            ))}
                          </div>
                          {tbl.constraints.length > 0 && (
                            <div className="mt-2 border-t pt-1.5 pl-2">
                              <div className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-muted-foreground uppercase">
                                <ShieldCheck className="h-3 w-3 text-emerald-400" />
                                Keys & Constraints ({tbl.constraints.length})
                              </div>
                              {tbl.constraints.map((ct) => (
                                <button
                                  key={ct.name}
                                  onClick={() => setSelectedDef(`${ct.name}: ${ct.type} ${ct.detail}`)}
                                  className="flex w-full items-center justify-between rounded px-1.5 py-0.5 text-left font-mono text-[11px] hover:bg-secondary"
                                >
                                  <span className="truncate">{ct.name}</span>
                                  <span className="ml-2 shrink-0 text-[10px] text-primary">{ct.type}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Triggers tree */}
                <div>
                  <button
                    onClick={() => setTriggersOpen((v) => !v)}
                    className="flex w-full items-center justify-between rounded-lg px-2 py-1.5 font-semibold hover:bg-secondary"
                  >
                    <span className="flex items-center gap-1.5">
                      {triggersOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                      <Zap className="h-3.5 w-3.5 text-amber-400" />
                      Triggers
                    </span>
                    <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px]">
                      {schema.triggers.length}
                    </span>
                  </button>

                  {triggersOpen && schema.triggers.length > 0 && (
                    <div className="mt-1 space-y-1 pl-5">
                      {schema.triggers.map((tr) => (
                        <button
                          key={tr.name}
                          onClick={() => setSelectedDef(tr.definition)}
                          className="flex w-full items-center justify-between rounded-lg border bg-background/50 px-2.5 py-1.5 text-left font-mono text-[11px] hover:bg-secondary"
                        >
                          <span>{tr.name}</span>
                          <span className="text-[10px] text-muted-foreground">
                            ON {tr.tableName} ({tr.events})
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Definition Viewer */}
          <div className="flex flex-col bg-background/40 p-4">
            <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <FileCode2 className="h-3.5 w-3.5" />
              {t('Chi tiết định nghĩa', 'Object Definition')}
            </div>
            {selectedDef ? (
              <pre className="flex-1 overflow-auto rounded-xl border bg-[#1e1e1e] p-3 font-mono text-xs text-zinc-100">
                {selectedDef}
              </pre>
            ) : (
              <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed text-xs text-muted-foreground">
                {t('Chọn ràng buộc hoặc trigger để xem định nghĩa', 'Select a constraint or trigger to view its definition')}
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end border-t px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg bg-secondary px-4 py-1.5 text-sm font-medium hover:opacity-90"
          >
            {t('Đóng', 'Close')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function HelpGuidelinesModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { t } = useApp();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" onClick={onClose}>
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl border bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b px-5 py-4">
          <h2 className="text-base font-semibold">
            {t('Hướng dẫn & Quy định làm bài', 'Help & Guidelines')}
          </h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[72vh] space-y-5 overflow-y-auto p-5 text-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border bg-background/50 p-4">
              <div className="font-semibold">Phím tắt trình soạn thảo</div>
              <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                <li>
                  <kbd className="rounded border bg-secondary px-1.5 py-0.5 font-mono">Ctrl + Enter</kbd> Thực thi toàn bộ hoặc đoạn đang bôi đen.
                </li>
                <li>
                  <kbd className="rounded border bg-secondary px-1.5 py-0.5 font-mono">Ctrl + S</kbd> Lưu bản nháp vào trình duyệt.
                </li>
                <li>
                  <kbd className="rounded border bg-secondary px-1.5 py-0.5 font-mono">Ctrl + Z</kbd> / <kbd className="rounded border bg-secondary px-1.5 py-0.5 font-mono">Ctrl + Y</kbd> Hoàn tác / làm lại thao tác chỉnh sửa (kể cả sau khi bấm Đặt lại).
                </li>
                <li>
                  <kbd className="rounded border bg-secondary px-1.5 py-0.5 font-mono">Ctrl + Shift + ↑ ↓ ← →</kbd> Bôi đen nhanh theo từ hoặc theo dòng (<kbd className="rounded border bg-secondary px-1.5 py-0.5 font-mono">Ctrl + ← / →</kbd> để di chuyển theo từ).
                </li>
              </ul>
            </div>
            <div className="rounded-xl border bg-background/50 p-4">
              <div className="font-semibold">Quy tắc thực hành & nộp bài</div>
              <ul className="mt-2 space-y-1.5 text-xs text-muted-foreground">
                <li>• Không dùng <code>CREATE / USE / DROP DATABASE</code> (mỗi đề đã cô lập CSDL riêng).</li>
                <li>• Không sử dụng CTE (<code>WITH ... AS</code>); hãy dùng truy vấn lồng (subquery), <code>TOP ... WITH TIES</code> hoặc <code>NOT EXISTS</code>.</li>
                <li>• Tên cột SELECT phân biệt chữ hoa/thường theo yêu cầu đề.</li>
                <li>• Nếu sửa câu đã nộp, hãy bấm <strong>Nộp lại</strong> để lưu bản mới.</li>
              </ul>
            </div>
          </div>

          <div>
            <div className="mb-2 font-semibold">Tra cứu nhanh lỗi SQL thường gặp</div>
            <div className="overflow-x-auto rounded-xl border">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b bg-secondary/50">
                    <th className="px-3 py-2 font-semibold">Thông báo lỗi</th>
                    <th className="px-3 py-2 font-semibold">Nguyên nhân</th>
                    <th className="px-3 py-2 font-semibold">Cách xử lý</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {SQL_ERROR_GUIDE.map((item) => (
                    <tr key={item.error}>
                      <td className="px-3 py-2 font-mono text-rose-400">{item.error}</td>
                      <td className="px-3 py-2 text-muted-foreground">{item.cause}</td>
                      <td className="px-3 py-2 text-muted-foreground">{item.fix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t px-5 py-3">
          <button
            onClick={onClose}
            className="rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground"
          >
            {t('Đã hiểu', 'Got it')}
          </button>
        </div>
      </div>
    </div>
  );
}

export function FullscreenGateModal({
  open,
  violations,
  maxViolations,
  onEnterFullscreen,
  onSwitchPractice,
}: {
  open: boolean;
  violations: number;
  maxViolations: number;
  onEnterFullscreen: () => void;
  onSwitchPractice: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/15 text-primary">
          <Maximize2 className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold">Yêu cầu toàn màn hình</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Chế độ Thi thử yêu cầu toàn màn hình để tập trung làm bài. Vui lòng nhấn nút bên dưới để vào toàn màn hình và bắt đầu/tiếp tục.
        </p>
        {violations > 0 && (
          <div className="mt-3 flex items-center justify-center gap-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              Focus Monitor đã ghi nhận {violations}/{maxViolations} lần rời màn hình.
            </span>
          </div>
        )}
        <div className="mt-5 flex flex-col gap-2">
          <button
            onClick={onEnterFullscreen}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            <Maximize2 className="h-4 w-4" />
            Vào toàn màn hình
          </button>
          <button
            onClick={onSwitchPractice}
            className="w-full rounded-xl border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            Chuyển sang Chế độ Ôn tập (không khóa màn hình)
          </button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmSubmitExamModal({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { t } = useApp();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4" onClick={onCancel}>
      <div
        className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-lg font-bold">{title}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="rounded-lg border px-4 py-2 text-sm font-medium hover:bg-secondary"
          >
            {t('Hủy', 'Cancel')}
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function DuplicateTabModal({
  open,
  onTakeOver,
  onGoBack,
}: {
  open: boolean;
  onTakeOver: () => void;
  onGoBack: () => void;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-card p-6 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold">Phiên thi bị tạm dừng</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Phát hiện bài thi này đang được mở ở một thẻ trình duyệt khác. Chế độ Thi thử chỉ cho phép mở 1 thẻ duy nhất tại một thời điểm.
        </p>
        <div className="mt-5 flex flex-col gap-2">
          <button
            onClick={onTakeOver}
            className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Tiếp tục làm bài ở thẻ này
          </button>
          <button
            onClick={onGoBack}
            className="w-full rounded-xl border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            Quay về trang chi tiết đề
          </button>
        </div>
      </div>
    </div>
  );
}

export function ExamSummaryModal({
  open,
  reason,
  submittedCount,
  passedCount,
  totalQuestions,
  score,
  maxScore,
  violations,
  isExamMode,
  onDownloadSql,
  onDownloadZip,
  onReview,
  onBackDetail,
}: {
  open: boolean;
  reason: 'manual' | 'timeout' | 'violations';
  submittedCount: number;
  passedCount: number;
  totalQuestions: number;
  score: number;
  maxScore: number;
  violations: number;
  isExamMode: boolean;
  onDownloadSql: () => void;
  onDownloadZip: () => void;
  onReview: () => void;
  onBackDetail: () => void;
}) {
  if (!open) return null;

  const heading =
    reason === 'violations'
      ? 'Bài thi đã bị khóa & tự nộp (3/3 vi phạm)'
      : reason === 'timeout'
      ? 'Hết giờ! Hệ thống đã tự động nộp bài'
      : 'Đã nộp bài thi thành công';

  return (
    <div className="fixed inset-0 z-[65] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center">
          <div
            className={`mb-3 flex h-12 w-12 items-center justify-center rounded-xl ${
              reason === 'violations'
                ? 'bg-rose-500/15 text-rose-400'
                : 'bg-emerald-500/15 text-emerald-500'
            }`}
          >
            {reason === 'violations' ? (
              <ShieldAlert className="h-6 w-6" />
            ) : (
              <Award className="h-6 w-6" />
            )}
          </div>
          <h2 className="text-lg font-bold">{heading}</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Toàn bộ bài làm đã được lưu cục bộ trên trình duyệt của bạn.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl border bg-background/60 p-3">
            <div className="text-[11px] text-muted-foreground">Đã nộp</div>
            <div className="mt-0.5 text-base font-bold">
              {submittedCount}/{totalQuestions}
            </div>
          </div>
          <div className="rounded-xl border bg-background/60 p-3">
            <div className="text-[11px] text-muted-foreground">Đạt test</div>
            <div className="mt-0.5 text-base font-bold text-emerald-500">
              {passedCount}/{totalQuestions}
            </div>
          </div>
          <div className="rounded-xl border bg-background/60 p-3">
            <div className="text-[11px] text-muted-foreground">Điểm tạm tính</div>
            <div className="mt-0.5 text-base font-bold text-primary">
              {Number(score.toFixed(2))}/{Number(maxScore.toFixed(2))}
            </div>
          </div>
        </div>

        {isExamMode && (
          <div className="mt-3 flex items-center justify-between rounded-lg border bg-secondary/40 px-3.5 py-2 text-xs">
            <span className="text-muted-foreground">Cảnh báo Focus Monitor</span>
            <span className={`font-mono font-semibold ${violations >= 3 ? 'text-rose-400' : violations > 0 ? 'text-amber-400' : 'text-emerald-500'}`}>
              {violations}/3
            </span>
          </div>
        )}

        <div className="mt-4 flex gap-2">
          <button
            onClick={onDownloadSql}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border bg-background px-3 py-2 text-xs font-medium hover:bg-secondary"
          >
            <Download className="h-3.5 w-3.5" />
            Tải .sql
          </button>
          <button
            onClick={onDownloadZip}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border bg-background px-3 py-2 text-xs font-medium hover:bg-secondary"
          >
            <FileArchive className="h-3.5 w-3.5" />
            Tải .zip
          </button>
        </div>

        <div className="mt-3 flex flex-col gap-2">
          <button
            onClick={onReview}
            className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-90"
          >
            Xem lại bài làm
          </button>
          <button
            onClick={onBackDetail}
            className="w-full rounded-xl border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            Quay về trang chi tiết
          </button>
        </div>
      </div>
    </div>
  );
}
