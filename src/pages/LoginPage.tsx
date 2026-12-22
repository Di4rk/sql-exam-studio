import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Globe, Moon, ShieldCheck, Sun } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo } from '../components/BrandLogo';

export function LoginPage() {
  const { theme, toggleTheme, lang, toggleLang, t, login } = useApp();
  const [email, setEmail] = useState('student@example.com');
  const [password, setPassword] = useState('demo123456');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(email);
    navigate('/student');
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-to-br from-background via-card to-accent/30 p-4 md:p-8">
      {/* Radial violet background accents */}
      <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-violet-500/10 blur-3xl" />
      <div className="pointer-events-none absolute right-1/4 -bottom-24 h-96 w-96 rounded-full bg-purple-500/10 blur-3xl" />

      {/* Top right controls */}
      <div className="relative z-10 mx-auto mb-6 flex max-w-6xl justify-end gap-2">
        <button
          onClick={toggleTheme}
          className="rounded-lg border bg-card/80 p-2 text-muted-foreground backdrop-blur hover:bg-secondary hover:text-foreground"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
        </button>
        <button
          onClick={toggleLang}
          className="flex items-center gap-1.5 rounded-lg border bg-card/80 px-3 py-1.5 text-xs font-semibold text-muted-foreground backdrop-blur hover:bg-secondary hover:text-foreground"
        >
          <Globe className="h-3.5 w-3.5" />
          {lang.toUpperCase()}
        </button>
      </div>

      {/* Rounded inner border frame */}
      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-10 rounded-3xl border bg-card/40 p-6 shadow-2xl backdrop-blur-sm md:p-12 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left Platform Hero */}
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border bg-secondary/70 px-3 py-1 text-xs font-semibold tracking-wider uppercase">
            <span className="text-primary">SQL EXAM STUDIO</span>
            <span className="text-muted-foreground">·</span>
            <span className="text-muted-foreground">OPEN PRACTICE</span>
          </div>

          <h1 className="text-3xl leading-tight font-bold tracking-tight md:text-5xl">
            {t(
              'Nền tảng thực hành T-SQL cho sinh viên ôn thi.',
              'An open T-SQL practice studio for database exams.'
            )}
          </h1>

          <p className="max-w-lg text-base text-muted-foreground">
            {t(
              'Không gian luyện thi Cơ sở dữ liệu chạy hoàn toàn cục bộ trên trình duyệt với 13 bộ đề ôn tập (gồm đề tự soạn và đề sinh viên chia sẻ).',
              'Practice relational database design, constraints, triggers, and T-SQL queries locally in your browser.'
            )}
          </p>

          <div className="grid gap-3 pt-2 sm:grid-cols-3">
            <div className="rounded-xl border bg-card/70 p-4">
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {t('BỘ ĐỀ', 'PRACTICE SETS')}
              </div>
              <div className="mt-1 text-lg font-bold">13</div>
              <div className="text-xs text-muted-foreground">
                {t('đề tự luyện & chia sẻ', 'curated & shared sets')}
              </div>
            </div>
            <div className="rounded-xl border bg-card/70 p-4">
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                {t('CÂU HỎI SQL', 'SQL EXERCISES')}
              </div>
              <div className="mt-1 text-lg font-bold">118</div>
              <div className="text-xs text-muted-foreground">
                {t('DDL, CHECK, Trigger & DQL', 'DDL, CHECK, Trigger & DQL')}
              </div>
            </div>
            <div className="rounded-xl border bg-card/70 p-4">
              <div className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                OFFLINE
              </div>
              <div className="mt-1 text-lg font-bold text-emerald-500">WASM Engine</div>
              <div className="text-xs text-muted-foreground">
                {t('Chấm & phản hồi tức thì', 'Real-time results & feedback')}
              </div>
            </div>
          </div>
        </div>

        {/* Right Login Card */}
        <div className="mx-auto w-full max-w-md rounded-2xl border bg-card p-6 shadow-xl md:p-8">
          <div className="mb-6 flex flex-col items-center text-center">
            <BrandLogo className="mb-4 h-12 w-12" />
            <h2 className="text-2xl font-bold tracking-tight">
              {t('Chào mừng trở lại', 'Welcome back')}
            </h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">
                {t('Email hoặc Tên đăng nhập', 'Email or Username')}
              </label>
              <input
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@example.com"
                className="w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {t('Dùng tài khoản demo bất kỳ để lưu tiến độ cục bộ.', 'Use any demo email to save progress locally.')}
              </p>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium">
                {t('Mật khẩu', 'Password')}
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                className="w-full rounded-lg border bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {t('Độ dài tối thiểu 6 ký tự.', 'Minimum 6 characters.')}
              </p>
            </div>

            <div className="flex items-center gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>
                {t(
                  'Môi trường thực hành SQL cục bộ sẵn sàng (chạy hoàn toàn trên trình duyệt).',
                  'Local SQL practice environment ready (runs 100% in browser).'
                )}
              </span>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90"
            >
              {t('Đăng nhập', 'Continue')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
