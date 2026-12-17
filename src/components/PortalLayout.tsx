import React, { useMemo, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Command as CommandIcon,
  FileCode2,
  Gauge,
  GraduationCap,
  LogOut,
  Menu,
  Moon,
  MoreVertical,
  Search,
  Sun,
  User,
  Wifi,
  X,
} from 'lucide-react';
import { ASSIGNMENTS } from '../data';
import { useApp } from '../context/AppContext';
import { BrandLogo } from './BrandLogo';

export function PortalLayout({
  breadcrumb,
  children,
}: {
  breadcrumb?: string;
  children: React.ReactNode;
}) {
  const {
    theme,
    toggleTheme,
    lang,
    toggleLang,
    t,
    user,
    logout,
    commandOpen,
    setCommandOpen,
  } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const resolvedBreadcrumb = useMemo(() => {
    if (breadcrumb) return breadcrumb;
    const p = location.pathname;
    if (p.includes('/classes')) return t('Sinh viên / Lớp học', 'Students / Classes');
    if (p.includes('/network-check')) return t('Sinh viên / Kiểm tra mạng', 'Students / Network Check');
    if (p.includes('/profile')) return t('Sinh viên / Hồ sơ', 'Students / Profile');
    return t('Sinh viên', 'Students');
  }, [breadcrumb, location.pathname, lang]);

  const navItems = [
    { to: '/student', label: t('Tổng quan', 'Dashboard'), icon: Gauge, end: true },
    { to: '/student/classes', label: t('Lớp học', 'Classes'), icon: GraduationCap, end: false },
    { to: '/student/network-check', label: t('Kiểm tra mạng', 'Network Check'), icon: Wifi, end: false },
  ];

  const filteredAssignments = useMemo(() => {
    const q = cmdQuery.trim().toLowerCase();
    if (!q) return ASSIGNMENTS.slice(0, 8);
    return ASSIGNMENTS.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.dbName.toLowerCase().includes(q) ||
        (a.code || '').toLowerCase().includes(q)
    );
  }, [cmdQuery]);

  return (
    <div className="flex h-screen w-full overflow-hidden bg-background text-foreground">
      {/* Left Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'w-64 border-r' : 'w-0 overflow-hidden border-r-0'
        } flex shrink-0 flex-col bg-card/60 transition-all duration-200`}
      >
        <div className="flex h-14 items-center gap-2.5 border-b px-4">
          <BrandLogo className="h-7 w-7 shrink-0" />
          <span className="text-[15px] font-semibold tracking-tight whitespace-nowrap">
            SQL Exam Studio
          </span>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4">
          <div className="mb-2 px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t('HỌC TẬP', 'STUDY')}
          </div>
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-primary/15 text-primary'
                        : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                    }`
                  }
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-6 mb-2 px-2.5 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t('TÀI LIỆU ÔN THI', 'STUDY RESOURCES')}
          </div>
          <NavLink
            to="/student/handbook"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-primary/15 text-primary'
                  : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
              }`
            }
          >
            <BookOpen className="h-4 w-4 shrink-0" />
            <span className="whitespace-nowrap">{t('Sổ tay thực hành SQL', 'SQL Study Handbook')}</span>
          </NavLink>
        </div>

        {/* Bottom User Card */}
        <div className="relative border-t p-3">
          {userMenuOpen && (
            <div className="absolute right-3 bottom-20 left-3 z-50 rounded-xl border bg-popover p-1.5 shadow-xl">
              <button
                onClick={() => {
                  setUserMenuOpen(false);
                  navigate('/student/profile');
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-secondary"
              >
                <User className="h-4 w-4 text-muted-foreground" />
                {t('Hồ sơ', 'Profile')}
              </button>
              <button
                onClick={() => {
                  setUserMenuOpen(false);
                  logout();
                  navigate('/login');
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
              >
                <LogOut className="h-4 w-4" />
                {t('Đăng xuất', 'Sign out')}
              </button>
            </div>
          )}

          <button
            onClick={() => setUserMenuOpen((v) => !v)}
            className="flex w-full items-center gap-2.5 rounded-xl p-2 text-left transition-colors hover:bg-secondary"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-xs font-semibold text-rose-700 dark:bg-rose-200 dark:text-rose-900">
              {user.initials}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{user.name}</div>
              <div className="truncate text-xs text-muted-foreground">{user.email}</div>
            </div>
            <MoreVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
          </button>

          <div className="mt-2 flex items-center justify-between px-2 text-[11px] text-muted-foreground">
            <span>© 2026 SQL Exam Studio</span>
            <span>v1.0.0</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b bg-background/95 px-4 backdrop-blur">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Open menu"
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span className="text-sm text-muted-foreground">{resolvedBreadcrumb}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCommandOpen(true)}
              className="flex items-center gap-2 rounded-lg border bg-card px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              <CommandIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Command</span>
              <kbd className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium">⌘K</kbd>
            </button>
            <button
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-lg p-2 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <button
              onClick={toggleLang}
              className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {lang.toUpperCase()}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>

      {/* Command Palette Modal */}
      {commandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 pt-24 backdrop-blur-xs"
          onClick={() => setCommandOpen(false)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-xl border bg-popover shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2.5 border-b px-3.5 py-3">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                autoFocus
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder={t(
                  'Tìm trang, đề thi, cơ sở dữ liệu...',
                  'Search pages, exams, databases...'
                )}
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
              <button
                onClick={() => setCommandOpen(false)}
                className="rounded p-1 text-muted-foreground hover:bg-secondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              <div className="px-2 py-1 text-[11px] font-semibold text-muted-foreground uppercase">
                {t('Học tập', 'Study')}
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.to}
                    onClick={() => {
                      navigate(item.to);
                      setCommandOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-sm hover:bg-secondary"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      {item.label}
                    </span>
                    <span className="text-xs text-muted-foreground">{item.to}</span>
                  </button>
                );
              })}

              <div className="mt-2 px-2 py-1 text-[11px] font-semibold text-muted-foreground uppercase">
                {t('Đề thi & Bài tập', 'Exams & Assignments')}
              </div>
              {filteredAssignments.map((a) => (
                <button
                  key={a.id}
                  onClick={() => {
                    navigate(`/student/assignments/${a.id}`);
                    setCommandOpen(false);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm hover:bg-secondary"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <FileCode2 className="h-4 w-4 shrink-0 text-primary" />
                    <span className="truncate">{a.title}</span>
                  </span>
                  <span className="ml-2 shrink-0 rounded bg-primary/15 px-1.5 py-0.5 text-[11px] font-medium text-primary">
                    {a.dbName}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between border-t bg-muted/40 px-3.5 py-2 text-xs text-muted-foreground">
              <span>⌘ + K {t('Mở nhanh', 'Open quickly')}</span>
              <span>Esc {t('Đóng', 'Close')}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
