import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import JSZip from 'jszip';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Download,
  FileArchive,
  FileCode,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
} from 'lucide-react';
import { getAssignmentById, getClassById } from '../data';
import { useApp, type PracticeMode } from '../context/AppContext';
import { PortalLayout } from '../components/PortalLayout';

export function AssignmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t, submissions, completedAssignments, reopenAssignment } = useApp();
  const assignment = id ? getAssignmentById(id) : undefined;
  const [mode, setMode] = useState<PracticeMode>('practice');

  if (!assignment) {
    return (
      <PortalLayout>
        <div className="mx-auto max-w-3xl rounded-2xl border bg-card p-8 text-center">
          <div className="text-lg font-semibold">{t('Không tìm thấy bài thi', 'Assignment not found')}</div>
          <button
            onClick={() => navigate('/student/classes')}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
          >
            {t('Quay lại Lớp học', 'Back to Classes')}
          </button>
        </div>
      </PortalLayout>
    );
  }

  const cls = getClassById(assignment.classId);
  const solvedCount = assignment.questions.filter((q) => submissions[q.id]).length;
  const isCompleted = Boolean(completedAssignments[assignment.id]);

  const downloadSingleSql = () => {
    const content = assignment.questions
      .map((q) => {
        const sub = submissions[q.id];
        return `-- ==========================================\n-- ${q.title} (${q.points} đ)\n-- ==========================================\n${
          sub ? sub.code : '-- Thiết bị này chưa lưu bản code đã nộp.'
        }\n`;
      })
      .join('\n');
    const blob = new Blob([content], { type: 'text/sql;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${assignment.dbName}_${assignment.code || assignment.id}.sql`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadZipSql = async () => {
    const zip = new JSZip();
    for (const q of assignment.questions) {
      const sub = submissions[q.id];
      const safeName = q.title.replace(/[^a-zA-Z0-9_-]+/g, '_');
      zip.file(
        `${String(q.index).padStart(2, '0')}_${safeName}.sql`,
        sub ? sub.code : `-- Thiết bị này chưa lưu bản code đã nộp cho câu: ${q.title}\n`
      );
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${assignment.dbName}_${assignment.code || assignment.id}.zip`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PortalLayout breadcrumb={`${t('Sinh viên / Bài tập', 'Students / Assignments')} / ${assignment.title}`}>
      <div className="mx-auto max-w-4xl space-y-6">
        <button
          onClick={() => navigate('/student/classes')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('Quay lại danh sách lớp', 'Back to classes')}
        </button>

        {/* Main Detail Card matching Handbook p.4 & live audit */}
        <div className="rounded-2xl border bg-card p-6 shadow-xs md:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-500">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  {isCompleted ? t('Đã nộp bài', 'Submitted') : t('Đang diễn ra', 'Active')}
                </span>
                <span className="rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-primary">
                  CSDL: {assignment.dbName}
                </span>
                {assignment.sourceNote && (
                  <span className="rounded-full bg-sky-500/20 px-3 py-1 text-xs font-medium text-sky-400">
                    {assignment.sourceNote}
                  </span>
                )}
                {cls && (
                  <span className="rounded-full bg-secondary px-3 py-1 text-xs text-muted-foreground">
                    {cls.name}
                  </span>
                )}
              </div>

              <h1 className="text-2xl font-bold tracking-tight">{assignment.title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {t('Mở đề:', 'Open:')} {assignment.openTime}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {t('Thời lượng:', 'Duration:')} {assignment.durationMinutes} {t('phút', 'mins')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {t('Tiến độ:', 'Progress:')} {solvedCount}/{assignment.questions.length} {t('câu đã nộp', 'submitted')}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <button
                onClick={() => navigate(`/student/assignments/${assignment.id}/attempt?mode=${mode}`)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
              >
                <Play className="h-4 w-4" />
                {isCompleted
                  ? t('Xem lại bài làm', 'Review Attempt')
                  : solvedCount > 0
                  ? t('Tiếp tục làm bài', 'Continue Attempt')
                  : t('Bắt đầu làm bài', 'Start Attempt')}
              </button>

              {isCompleted && (
                <button
                  onClick={() => reopenAssignment(assignment.id)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t('Mở làm lại đề này', 'Retake this exam')}
                </button>
              )}
            </div>
          </div>

          {/* Study vs Exam Mode Selector */}
          <div className="mt-6 border-t pt-6">
            <div className="mb-3 text-sm font-semibold">
              {t('Chọn chế độ làm bài', 'Select Mode')}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode('practice')}
                className={`rounded-xl border p-4 text-left transition ${
                  mode === 'practice'
                    ? 'border-primary bg-primary/10 ring-1 ring-primary'
                    : 'bg-background/50 hover:bg-secondary/50'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <Sparkles className="h-4 w-4 text-primary" />
                  {t('Chế độ Ôn tập (Khuyên dùng)', 'Practice Mode (Recommended)')}
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {t(
                    'Không khóa toàn màn hình, không đếm vi phạm, có nút xem đáp án gợi ý và kết quả mong đợi để tự ôn thi.',
                    'No fullscreen lock, no violation counter, includes collapsible reference answers for exam prep.'
                  )}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('exam')}
                className={`rounded-xl border p-4 text-left transition ${
                  mode === 'exam'
                    ? 'border-rose-500 bg-rose-500/10 ring-1 ring-rose-500'
                    : 'bg-background/50 hover:bg-secondary/50'
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  <Shield className="h-4 w-4 text-rose-400" />
                  {t('Chế độ Thi thử (75 phút · Fullscreen)', 'Exam Simulation (75m · Fullscreen)')}
                </div>
                <p className="mt-1.5 text-xs text-muted-foreground">
                  {t(
                    'Luyện tập trong điều kiện thi 75 phút: đồng hồ đếm ngược, toàn màn hình và Focus Monitor 0/3.',
                    '75-minute timed practice: countdown timer, fullscreen mode, and Focus Monitor 0/3.'
                  )}
                </p>
              </button>
            </div>
          </div>

          {/* Download submitted code section (Handbook p.13) */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background/50 p-4">
            <div className="flex items-center gap-2.5 text-sm">
              <Download className="h-4 w-4 text-primary" />
              <span>{t('Tải bài làm của bạn', 'Download your submitted code')}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={downloadSingleSql}
                className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary"
              >
                <FileCode className="h-3.5 w-3.5" />
                {t('Tải file .sql', 'Download .sql')}
              </button>
              <button
                onClick={downloadZipSql}
                className="inline-flex items-center gap-1.5 rounded-lg border bg-card px-3 py-1.5 text-xs font-medium hover:bg-secondary"
              >
                <FileArchive className="h-3.5 w-3.5" />
                {t('Tải file .zip', 'Download .zip')}
              </button>
            </div>
          </div>
        </div>

        {/* Question Overview List */}
        <div className="rounded-2xl border bg-card p-6">
          <h2 className="text-base font-semibold">
            {t('Danh sách câu hỏi trong đề', 'Questions in this Exam')} ({assignment.questions.length})
          </h2>
          <div className="mt-4 divide-y rounded-xl border">
            {assignment.questions.map((q) => {
              const sub = submissions[q.id];
              return (
                <button
                  key={q.id}
                  onClick={() =>
                    navigate(`/student/assignments/${assignment.id}/attempt?mode=${mode}&q=${q.id}`)
                  }
                  className="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-secondary/50"
                >
                  <div className="min-w-0 pr-4">
                    <div className="truncate text-sm font-medium">{q.title}</div>
                    <div className="truncate text-xs text-muted-foreground">{q.prompt}</div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2.5">
                    <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-medium text-primary">
                      {q.points} {t('điểm', 'pts')}
                    </span>
                    {sub ? (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-medium text-emerald-500">
                        {t('Đã nộp', 'Submitted')}
                      </span>
                    ) : (
                      <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs text-muted-foreground">
                        {t('Chưa nộp', 'Pending')}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
