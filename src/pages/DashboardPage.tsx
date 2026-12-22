import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  Send,
} from 'lucide-react';
import { ASSIGNMENTS, CLASSES, getAssignmentById } from '../data';
import { useApp } from '../context/AppContext';
import { PortalLayout } from '../components/PortalLayout';

export function DashboardPage() {
  const { t, submissions, completedAssignments } = useApp();
  const navigate = useNavigate();

  const submissionList = Object.values(submissions).slice().reverse();
  const completedCount = Object.keys(completedAssignments).length;

  const stats = [
    {
      label: t('Lớp đã đăng ký', 'Enrolled Classes'),
      value: CLASSES.length,
      icon: BookOpen,
      iconClass: 'bg-blue-500/15 text-blue-400',
    },
    {
      label: t('Tổng bài tập', 'Total Assignments'),
      value: ASSIGNMENTS.length,
      icon: ClipboardList,
      iconClass: 'bg-emerald-500/15 text-emerald-400',
    },
    {
      label: t('Bài tập hoàn thành', 'Completed Assignments'),
      value: completedCount,
      icon: CheckCircle2,
      iconClass: 'bg-violet-500/15 text-violet-400',
    },
    {
      label: t('Tổng bài nộp', 'Total Submissions'),
      value: submissionList.length,
      icon: Send,
      iconClass: 'bg-amber-500/15 text-amber-400',
    },
  ];

  // Featured exams for quick exam practice
  const featuredExams = ASSIGNMENTS.filter((a) =>
    ['basics-qlcuahang', 'shared-de-01', 'shared-de-02', 'prac-de-01'].includes(a.id)
  );

  return (
    <PortalLayout breadcrumb={t('Sinh viên', 'Students')}>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('Tổng quan', 'Dashboard')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('Tổng quan hoạt động học tập của bạn', 'Overview of your learning activities')}
          </p>
        </div>

        {/* 4 KPI Stat Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="rounded-xl border bg-card p-5 shadow-xs">
                <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <div className={`flex h-7 w-7 items-center justify-center rounded-md ${s.iconClass}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span>{s.label}</span>
                </div>
                <div className="mt-3 text-2xl font-bold">{s.value}</div>
              </div>
            );
          })}
        </div>

        {/* Upcoming Deadlines / Quick Practice */}
        <div className="rounded-xl border bg-card p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-semibold">
              <Clock className="h-4 w-4 text-rose-400" />
              <span>{t('Đề thi & Ôn tập nổi bật', 'Upcoming Deadlines & Practice Sets')}</span>
            </div>
            <button
              onClick={() => navigate('/student/classes')}
              className="text-xs font-medium text-primary hover:underline"
            >
              {t(`Xem tất cả ${ASSIGNMENTS.length} bộ đề →`, `View all ${ASSIGNMENTS.length} sets →`)}
            </button>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {featuredExams.map((a) => {
              const solvedCount = a.questions.filter((q) => submissions[q.id]).length;
              return (
                <button
                  key={a.id}
                  onClick={() => navigate(`/student/assignments/${a.id}`)}
                  className="flex items-center justify-between rounded-xl border bg-background/60 p-4 text-left transition hover:border-primary/50 hover:bg-secondary/50"
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-sm font-semibold">{a.title}</span>
                      {a.sourceNote && (
                        <span className="shrink-0 rounded-full bg-sky-500/20 px-2 py-0.5 text-[11px] font-medium text-sky-400">
                          {a.sourceNote}
                        </span>
                      )}
                      <span className="shrink-0 rounded-full bg-rose-500/20 px-2 py-0.5 text-[11px] font-medium text-rose-400">
                        {t('Bài kiểm tra', 'Exam')}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-muted-foreground">
                      {a.dbName} · {a.questions.length} {t('câu', 'questions')} · {solvedCount}/{a.questions.length}{' '}
                      {t('đã nộp', 'submitted')}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Recent Submissions */}
        <div className="rounded-xl border bg-card p-5 shadow-xs">
          <div>
            <h2 className="text-base font-semibold">{t('Bài nộp gần đây', 'Recent Submissions')}</h2>
            <p className="text-xs text-muted-foreground">
              {t('Các hoạt động nộp bài gần nhất của bạn', 'Your latest submission activities')}
            </p>
          </div>

          <div className="mt-4 space-y-2.5">
            {submissionList.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                {t('Chưa có bài nộp nào.', 'No submissions yet.')}
              </div>
            ) : (
              submissionList.slice(0, 6).map((sub) => {
                const assignment = getAssignmentById(sub.assignmentId);
                const question = assignment?.questions.find((q) => q.id === sub.questionId);
                return (
                  <button
                    key={sub.questionId}
                    onClick={() => navigate(`/student/assignments/${sub.assignmentId}/attempt?q=${sub.questionId}`)}
                    className="flex w-full items-center justify-between rounded-xl border bg-background/50 px-4 py-3 text-left transition hover:border-primary/40 hover:bg-secondary/40"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">
                        {question?.title || sub.questionId}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {assignment?.title || sub.assignmentId}
                      </div>
                    </div>
                    <div className="ml-4 flex shrink-0 items-center gap-3">
                      <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium">
                        {t('Đã nộp', 'Submitted')}
                      </span>
                      <span className="text-xs text-muted-foreground">{sub.submittedAt}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
