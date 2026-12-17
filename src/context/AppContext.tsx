import React, { createContext, useContext, useEffect, useState } from 'react';
import type { SubmissionRecord } from '../data/types';

export type ThemeMode = 'dark' | 'light';
export type LangMode = 'vi' | 'en';
export type PracticeMode = 'practice' | 'exam';

interface EditorSettings {
  autoSave: boolean;
  autoComplete: boolean;
}

interface UserProfile {
  name: string;
  email: string;
  code: string;
  initials: string;
}

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  lang: LangMode;
  toggleLang: () => void;
  t: (vi: string, en: string) => string;
  user: UserProfile;
  isAuthenticated: boolean;
  login: (email?: string) => void;
  logout: () => void;
  drafts: Record<string, string>;
  saveDraft: (questionId: string, code: string) => void;
  submissions: Record<string, SubmissionRecord>;
  submitQuestion: (assignmentId: string, questionId: string, code: string, passed?: boolean) => void;
  completedAssignments: Record<string, string>;
  markAssignmentCompleted: (assignmentId: string) => void;
  reopenAssignment: (assignmentId: string) => void;
  editorSettings: EditorSettings;
  updateEditorSettings: (patch: Partial<EditorSettings>) => void;
  commandOpen: boolean;
  setCommandOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AppContext = createContext<AppContextValue | null>(null);

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => readStorage('ses_theme', 'dark'));
  const [lang, setLang] = useState<LangMode>(() => readStorage('ses_lang', 'vi'));
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => readStorage('ses_auth', true));
  const [user, setUser] = useState<UserProfile>(() =>
    readStorage('ses_user', {
      name: 'Sinh viên Thực hành',
      email: 'student@example.com',
      code: 'SV202601',
      initials: 'SV',
    })
  );
  const [drafts, setDrafts] = useState<Record<string, string>>(() =>
    readStorage('ses_drafts_v1', {})
  );
  const [submissions, setSubmissions] = useState<Record<string, SubmissionRecord>>(() =>
    readStorage('ses_submissions_v1', {})
  );
  const [completedAssignments, setCompletedAssignments] = useState<Record<string, string>>(() =>
    readStorage('ses_completed_v1', {})
  );
  const [editorSettings, setEditorSettings] = useState<EditorSettings>(() =>
    readStorage('ses_editor_settings', { autoSave: true, autoComplete: true })
  );
  const [commandOpen, setCommandOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    localStorage.setItem('ses_theme', JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ses_lang', JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const toggleLang = () => setLang((prev) => (prev === 'vi' ? 'en' : 'vi'));
  const t = (vi: string, en: string) => (lang === 'vi' ? vi : en);

  const login = (email?: string) => {
    if (email && email.trim()) {
      const cleanEmail = email.trim();
      const handle = cleanEmail.split('@')[0] || 'SV202601';
      const nextUser = {
        ...user,
        email: cleanEmail,
        code: handle.toUpperCase(),
      };
      setUser(nextUser);
      localStorage.setItem('ses_user', JSON.stringify(nextUser));
    }
    setIsAuthenticated(true);
    localStorage.setItem('ses_auth', 'true');
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem('ses_auth', 'false');
  };

  const saveDraft = (questionId: string, code: string) => {
    setDrafts((prev) => {
      const next = { ...prev, [questionId]: code };
      localStorage.setItem('ses_drafts_v1', JSON.stringify(next));
      return next;
    });
  };

  const submitQuestion = (
    assignmentId: string,
    questionId: string,
    code: string,
    passed?: boolean
  ) => {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const yyyy = now.getFullYear();
    const submittedAt = `${hh}:${mm} ${dd}/${mo}/${yyyy}`;

    setSubmissions((prev) => {
      const next = {
        ...prev,
        [questionId]: { questionId, assignmentId, code, submittedAt, passed },
      };
      localStorage.setItem('ses_submissions_v1', JSON.stringify(next));
      return next;
    });
  };

  const markAssignmentCompleted = (assignmentId: string) => {
    const now = new Date().toLocaleString('vi-VN');
    setCompletedAssignments((prev) => {
      const next = { ...prev, [assignmentId]: now };
      localStorage.setItem('ses_completed_v1', JSON.stringify(next));
      return next;
    });
  };

  const reopenAssignment = (assignmentId: string) => {
    setCompletedAssignments((prev) => {
      const next = { ...prev };
      delete next[assignmentId];
      localStorage.setItem('ses_completed_v1', JSON.stringify(next));
      return next;
    });
  };

  const updateEditorSettings = (patch: Partial<EditorSettings>) => {
    setEditorSettings((prev) => {
      const next = { ...prev, ...patch };
      localStorage.setItem('ses_editor_settings', JSON.stringify(next));
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        lang,
        toggleLang,
        t,
        user,
        isAuthenticated,
        login,
        logout,
        drafts,
        saveDraft,
        submissions,
        submitQuestion,
        completedAssignments,
        markAssignmentCompleted,
        reopenAssignment,
        editorSettings,
        updateEditorSettings,
        commandOpen,
        setCommandOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
