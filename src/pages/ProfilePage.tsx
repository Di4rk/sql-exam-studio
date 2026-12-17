import React, { useState } from 'react';
import { CheckCircle2, Lock, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PortalLayout } from '../components/PortalLayout';

export function ProfilePage() {
  const { t, user } = useApp();
  const [tab, setTab] = useState<'info' | 'security'>('info');
  const [curPw, setCurPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPw !== confirmPw) {
      setToast(t('Mật khẩu xác nhận không khớp.', 'Confirmation password does not match.'));
      return;
    }
    setCurPw('');
    setNewPw('');
    setConfirmPw('');
    setToast(t('Đã cập nhật mật khẩu thành công (môi trường cục bộ).', 'Password updated locally.'));
  };

  return (
    <PortalLayout breadcrumb={t('Sinh viên / Hồ sơ', 'Students / Profile')}>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t('Hồ sơ', 'Profile')}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('Thông tin tài khoản sinh viên của bạn', 'Your student account details')}
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-[240px_1fr]">
          {/* Left profile nav */}
          <div className="space-y-1 rounded-2xl border bg-card p-3 self-start">
            <button
              onClick={() => setTab('info')}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                tab === 'info'
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              <User className="h-4 w-4" />
              {t('Thông tin cá nhân', 'Personal information')}
            </button>
            <button
              onClick={() => setTab('security')}
              className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                tab === 'security'
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`}
            >
              <Lock className="h-4 w-4" />
              {t('Bảo mật', 'Security')}
            </button>
          </div>

          {/* Right Panel */}
          <div className="rounded-2xl border bg-card p-6">
            {tab === 'info' ? (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-lg font-bold text-rose-700 dark:bg-rose-200 dark:text-rose-900">
                    {user.initials}
                  </div>
                  <div>
                    <div className="text-lg font-bold">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      {t('Họ và tên', 'Name')}
                    </label>
                    <input
                      readOnly
                      value={user.name}
                      className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      Email
                    </label>
                    <input
                      readOnly
                      value={user.email}
                      className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted-foreground">
                      {t('Mã sinh viên', 'Code')}
                    </label>
                    <input
                      readOnly
                      value={user.code}
                      className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <form onSubmit={handlePasswordChange} className="max-w-md space-y-4">
                <h2 className="text-base font-semibold">{t('Đổi mật khẩu', 'Change Password')}</h2>
                {toast && (
                  <div className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-500">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {toast}
                  </div>
                )}
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    {t('Mật khẩu hiện tại', 'Current Password')}
                  </label>
                  <input
                    type="password"
                    value={curPw}
                    onChange={(e) => setCurPw(e.target.value)}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    {t('Mật khẩu mới', 'New Password')}
                  </label>
                  <input
                    type="password"
                    value={newPw}
                    onChange={(e) => setNewPw(e.target.value)}
                    minLength={6}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="mb-1 block text-sm font-medium">
                    {t('Xác nhận mật khẩu mới', 'Confirm New Password')}
                  </label>
                  <input
                    type="password"
                    value={confirmPw}
                    onChange={(e) => setConfirmPw(e.target.value)}
                    minLength={6}
                    className="w-full rounded-lg border bg-background px-3 py-2 text-sm"
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
                >
                  {t('Đổi mật khẩu', 'Change Password')}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
