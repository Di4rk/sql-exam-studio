import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { CLASSES, getAssignmentsByClass } from '../data';
import { useApp } from '../context/AppContext';
import { PortalLayout } from '../components/PortalLayout';

export function ClassesPage() {
  const { t, submissions, completedAssignments } = useApp();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    'cls-sql-basics': true,
    'cls-community-shared': true,
    'cls-sql-practice-10': true,
  });

  const toggleClass = (id: string) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <PortalLayout breadcrumb={t('Sinh viên / Lớp học', 'Students / Classes')}>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('Lớp học', 'Classes')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {CLASSES.length} {t('lớp học', 'classes')}
          </p>
        </div>

        <div className="space-y-4">
          {CLASSES.map((cls) => {
            const list = getAssignmentsByClass(cls.id);
            const isOpen = Boolean(expanded[cls.id]);
            return (
              <div key={cls.id} className="overflow-hidden rounded-2xl border bg-card shadow-xs">
                {/* Class Header */}
                <button
                  onClick={() => toggleClass(cls.id)}
                  className="flex w-full items-center justify-between p-5 text-left transition hover:bg-secondary/30"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="mt-1 h-10 w-1 rounded-full bg-primary" />
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-base font-semibold">{cls.name}</span>
                        <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                          {cls.semester}
                        </span>
                        <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-medium text-primary">
                          {list.length} {t('đề', 'exams')}
                        </span>
                      </div>
                      <div className="mt-1 text-sm text-muted-foreground">{cls.instructor}</div>
                    </div>
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    {isOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </div>
                </button>

                {/* Assignment Rows */}
                {isOpen && (
                  <div className="space-y-2.5 border-t bg-background/40 p-4">
                    {list.map((a) => {
                      const solved = a.questions.filter((q) => submissions[q.id]).length;
                      const isDone = Boolean(completedAssignments[a.id]);
                      return (
                        <button
                          key={a.id}
                          onClick={() => navigate(`/student/assignments/${a.id}`)}
                          className="flex w-full items-center justify-between rounded-xl border bg-card px-4 py-3.5 text-left transition hover:border-primary/50 hover:bg-secondary/40"
                        >
                          <div className="min-w-0 pr-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold">{a.title}</span>
                              <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-medium text-rose-400">
                                {a.type === 'exam'
                                  ? t('Bài kiểm tra', 'Exam')
                                  : t('Bài tập về nhà', 'Homework')}
                              </span>
                              {a.sourceNote && (
                                <span className="rounded-full bg-sky-500/20 px-2.5 py-0.5 text-[11px] font-medium text-sky-400">
                                  {a.sourceNote}
                                </span>
                              )}
                              {isDone && (
                                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
                                  {t('Đã hoàn thành', 'Completed')}
                                </span>
                              )}
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3.5 w-3.5" />
                                {a.openTime}
                              </span>
                              <span>·</span>
                              <span>{a.dbName}</span>
                              <span>·</span>
                              <span>
                                {solved}/{a.questions.length} {t('câu đã nộp', 'submitted')}
                              </span>
                            </div>
                          </div>
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary text-muted-foreground">
                            <ArrowRight className="h-4 w-4" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </PortalLayout>
  );
}
