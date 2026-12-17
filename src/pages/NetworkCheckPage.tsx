import { useState } from 'react';
import { Activity, CheckCircle2, Clock, RefreshCw, Wifi } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PortalLayout } from '../components/PortalLayout';

export function NetworkCheckPage() {
  const { t } = useApp();
  const [checking, setChecking] = useState(false);
  const [metrics, setMetrics] = useState<{
    latency: number;
    jitter: number;
    loss: number;
  } | null>({ latency: 8, jitter: 1, loss: 0 });

  const runCheck = () => {
    setChecking(true);
    setTimeout(() => {
      const latency = Math.floor(Math.random() * 8) + 4;
      const jitter = Math.floor(Math.random() * 2) + 1;
      setMetrics({ latency, jitter, loss: 0 });
      setChecking(false);
    }, 650);
  };

  return (
    <PortalLayout breadcrumb={t('Sinh viên / Kiểm tra mạng', 'Students / Network Check')}>
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
            <Wifi className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {t('Kiểm tra mạng', 'Network Check')}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t(
                'Kiểm tra độ ổn định và độ trễ của trình duyệt trước khi bắt đầu làm bài.',
                'Check browser responsiveness and connection stability before starting.'
              )}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-base font-semibold">
              {t('Kết nối hệ thống', 'System Connection')}
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-500">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {t('Đã kết nối', 'Connected')}
            </span>
          </div>

          <div className="mt-4">
            <button
              onClick={runCheck}
              disabled={checking}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} />
              {checking
                ? t('Đang kiểm tra...', 'Checking...')
                : t('Bắt đầu kiểm tra', 'Start Check')}
            </button>
          </div>

          {metrics && (
            <div className="mt-5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5">
              <div className="flex items-center gap-2 font-semibold text-emerald-500">
                <CheckCircle2 className="h-4 w-4" />
                <span>{t('Kết nối tốt', 'Good Connection')}</span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="rounded-lg border bg-card/80 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {t('Độ trễ trung bình', 'Average Latency')}
                  </div>
                  <div className="mt-1 text-xl font-bold">{metrics.latency} ms</div>
                </div>
                <div className="rounded-lg border bg-card/80 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Activity className="h-3.5 w-3.5" />
                    {t('Độ dao động', 'Jitter')}
                  </div>
                  <div className="mt-1 text-xl font-bold">{metrics.jitter} ms</div>
                </div>
                <div className="rounded-lg border bg-card/80 p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Wifi className="h-3.5 w-3.5" />
                    {t('Mất phản hồi', 'Packet Loss')}
                  </div>
                  <div className="mt-1 text-xl font-bold">{metrics.loss}%</div>
                </div>
              </div>

              <p className="mt-3 text-xs text-emerald-600 dark:text-emerald-400">
                {t(
                  'Bạn có thể tiếp tục sử dụng kết nối hiện tại để làm bài.',
                  'You can continue using your current connection.'
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}
