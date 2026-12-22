import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Editor, { type OnMount } from '@monaco-editor/react';
import JSZip from 'jszip';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Download,
  Eye,
  EyeOff,
  FileCheck2,
  HelpCircle,
  KeyRound,
  LogOut,
  Moon,
  Play,
  RotateCcw,
  Save,
  Send,
  Settings2,
  SlidersHorizontal,
  Sun,
  Wifi,
  X,
  XCircle,
} from 'lucide-react';
import { getAssignmentById } from '../data';
import type { StudentSchemaSnapshot, WorkspaceResult } from '../data/types';
import { AssignmentRuntime, getSqlJs } from '../engine/tsqlEngine';
import { useApp, type PracticeMode } from '../context/AppContext';
import {
  ConfirmSubmitExamModal,
  DuplicateTabModal,
  ExamSummaryModal,
  FullscreenGateModal,
  HelpGuidelinesModal,
  SubmittedCodeModal,
  YourSchemaModal,
} from '../components/WorkspaceModals';

interface TableSample {
  name: string;
  columns: string[];
  rows: (string | number | null)[][];
}

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const {
    theme,
    toggleTheme,
    lang,
    toggleLang,
    t,
    user,
    drafts,
    saveDraft,
    submissions,
    submitQuestion,
    submitQuestionsBatch,
    completedAssignments,
    markAssignmentCompleted,
    editorSettings,
    updateEditorSettings,
  } = useApp();

  const assignment = id ? getAssignmentById(id) : undefined;
  const initialMode = (searchParams.get('mode') === 'exam' ? 'exam' : 'practice') as PracticeMode;
  const [mode, setMode] = useState<PracticeMode>(initialMode);

  const initialQId = searchParams.get('q');
  const [currentIdx, setCurrentIdx] = useState<number>(() => {
    if (!assignment || !initialQId) return 0;
    const found = assignment.questions.findIndex((q) => q.id === initialQId);
    return found >= 0 ? found : 0;
  });

  const currentQuestion = assignment?.questions[currentIdx];
  const isLocked = assignment ? Boolean(completedAssignments[assignment.id]) : false;

  // UI state
  const [leftTab, setLeftTab] = useState<'question' | 'schema'>('question');
  const [leftWidthPct, setLeftWidthPct] = useState(40);
  const [resultHeightPct, setResultHeightPct] = useState(38);
  const [showResultPane, setShowResultPane] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>({});
  const [showReferenceHint, setShowReferenceHint] = useState(false);
  const [showExpectedTable, setShowExpectedTable] = useState(false);

  // Modals & Toasts
  const [submittedModalOpen, setSubmittedModalOpen] = useState(false);
  const [schemaModalOpen, setSchemaModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [submitExamModalOpen, setSubmitExamModalOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [summaryModalOpen, setSummaryModalOpen] = useState(false);
  const [summaryReason, setSummaryReason] = useState<'manual' | 'timeout' | 'violations'>('manual');
  const [summaryStats, setSummaryStats] = useState({ submitted: 0, passed: 0, score: 0, maxScore: 0 });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [toastKind, setToastKind] = useState<'success' | 'warn' | 'error'>('success');

  // Exam timer & Strict Focus Monitor
  const [secondsLeft, setSecondsLeft] = useState((assignment?.durationMinutes || 75) * 60);
  const [nowClock, setNowClock] = useState(() => new Date());
  const [violations, setViolations] = useState(0);
  const [violationLog, setViolationLog] = useState<{ time: string; reason: string }[]>([]);
  const [violationPopoverOpen, setViolationPopoverOpen] = useState(false);
  const [needsFullscreen, setNeedsFullscreen] = useState(initialMode === 'exam' && !isLocked);
  const [duplicateTab, setDuplicateTab] = useState(false);
  const lastViolationAtRef = useRef<number>(0);
  const tabIdRef = useRef<string>(`tab-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`);
  const broadcastRef = useRef<BroadcastChannel | null>(null);
  const finalizedRef = useRef<boolean>(false);

  // SQL runtime & results
  const runtimeRef = useRef<AssignmentRuntime | null>(null);
  const editorRef = useRef<Parameters<OnMount>[0] | null>(null);
  const monacoRef = useRef<Parameters<OnMount>[1] | null>(null);
  const [sqlReady, setSqlReady] = useState(false);
  const [wasmError, setWasmError] = useState<string | null>(null);
  const [result, setResult] = useState<WorkspaceResult | null>(null);
  const [studentSchema, setStudentSchema] = useState<StudentSchemaSnapshot>({ tables: [], triggers: [] });
  const [sampleInstances, setSampleInstances] = useState<TableSample[]>([]);
  const [saveTick, setSaveTick] = useState<string | null>(null);
  const [localCode, setLocalCode] = useState<string>('');
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const showToast = useCallback((msg: string, kind: 'success' | 'warn' | 'error' = 'success') => {
    setToastKind(kind);
    setToastMsg(msg);
    setTimeout(() => setToastMsg((cur) => (cur === msg ? null : cur)), 3600);
  }, []);

  const loadSqlEngine = useCallback(() => {
    if (!assignment) return () => {};
    let active = true;
    setWasmError(null);
    setSqlReady(false);

    getSqlJs(`${import.meta.env.BASE_URL}sql-wasm.wasm`)
      .then((SQL) => {
        if (!active) return;
        runtimeRef.current?.dispose();
        const rt = new AssignmentRuntime(SQL);
        runtimeRef.current = rt;
        setSqlReady(true);

        const previewDb = new SQL.Database();
        try {
          previewDb.run(assignment.setupDdl);
          previewDb.run(assignment.seedSql);
          const samples: TableSample[] = assignment.tables.map((tbl) => {
            const res = previewDb.exec(`SELECT * FROM "${tbl.name}" LIMIT 3;`);
            return {
              name: tbl.name,
              columns: res[0]?.columns ?? tbl.columns.map((c) => c.name),
              rows: (res[0]?.values as (string | number | null)[][]) ?? [],
            };
          });
          setSampleInstances(samples);
        } finally {
          previewDb.close();
        }
      })
      .catch((err) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : String(err);
        setWasmError(msg);
        showToast('Không tải được trình chạy SQL (WASM). Bấm biểu tượng Wi-Fi để thử lại.', 'error');
      });

    return () => {
      active = false;
    };
  }, [assignment?.id, showToast]);

  // Load sql.js runtime + sample 3 rows per table for Schema -> Instances tab
  useEffect(() => {
    if (!assignment) return;
    finalizedRef.current = Boolean(completedAssignments[assignment.id]);
    const cleanup = loadSqlEngine();

    const initExp: Record<string, boolean> = {};
    assignment.tables.forEach((tbl) => {
      initExp[tbl.name] = true;
    });
    setExpandedTables(initExp);

    return () => {
      cleanup();
      runtimeRef.current?.dispose();
      runtimeRef.current = null;
    };
  }, [assignment?.id]);

  useEffect(() => {
    const aid = assignment?.id;
    if (!aid) return;
    return () => {
      const models = monacoRef.current?.editor.getModels() ?? [];
      for (const m of models) {
        if (m.uri.path.includes(`/${aid}/`)) {
          m.dispose();
        }
      }
    };
  }, [assignment?.id]);

  // Keep localCode synced when switching questions or when assignment changes
  const initialQuestionCode = useMemo(() => {
    if (!currentQuestion) return '';
    if (isLocked && submissions[currentQuestion.id]) return submissions[currentQuestion.id].code;
    if (drafts[currentQuestion.id] !== undefined) return drafts[currentQuestion.id];
    if (submissions[currentQuestion.id]) return submissions[currentQuestion.id].code;
    return currentQuestion.starterSql || '';
  }, [currentQuestion?.id, isLocked]);

  useEffect(() => {
    setLocalCode(initialQuestionCode);
    setHasUnsavedChanges(false);
    setShowReferenceHint(false);
    setShowExpectedTable(false);
  }, [initialQuestionCode, currentQuestion?.id]);

  // Helper to atomically finalize exam (manual / timeout / 3/3 violations)
  const finalizeExam = useCallback(
    (reason: 'manual' | 'timeout' | 'violations') => {
      if (!assignment || finalizedRef.current) return;
      finalizedRef.current = true;

      const latestCurrentCode = editorRef.current?.getValue() ?? localCode;
      const batchToSubmit: { questionId: string; code: string; passed?: boolean }[] = [];
      const mergedSubs: Record<string, { code: string; passed?: boolean }> = {};

      for (const q of assignment.questions) {
        const existingSub = submissions[q.id];
        if (existingSub) {
          mergedSubs[q.id] = { code: existingSub.code, passed: existingSub.passed };
        }
        const candidateCode =
          currentQuestion && q.id === currentQuestion.id ? latestCurrentCode : drafts[q.id];

        if (!existingSub && candidateCode && candidateCode.trim()) {
          let passed: boolean | undefined;
          if (runtimeRef.current) {
            try {
              const r = runtimeRef.current.runCode(assignment, q, candidateCode, false);
              passed = r.status === 'test_success' || r.status === 'exec_success';
            } catch {
              passed = undefined;
            }
          }
          batchToSubmit.push({ questionId: q.id, code: candidateCode, passed });
          mergedSubs[q.id] = { code: candidateCode, passed };
        }
      }

      if (batchToSubmit.length > 0) {
        submitQuestionsBatch(assignment.id, batchToSubmit);
      }

      let submittedCount = 0;
      let passedCount = 0;
      let score = 0;
      let maxScore = 0;
      for (const q of assignment.questions) {
        maxScore += q.points;
        const m = mergedSubs[q.id];
        if (m) {
          submittedCount++;
          if (m.passed) {
            passedCount++;
            score += q.points;
          }
        }
      }

      markAssignmentCompleted(assignment.id);
      setSubmitExamModalOpen(false);
      setExitModalOpen(false);
      setNeedsFullscreen(false);
      setDuplicateTab(false);
      setSummaryStats({
        submitted: submittedCount,
        passed: passedCount,
        score,
        maxScore,
      });
      setSummaryReason(reason);
      setSummaryModalOpen(true);

      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    },
    [
      assignment,
      currentQuestion,
      drafts,
      localCode,
      submissions,
      submitQuestionsBatch,
      markAssignmentCompleted,
    ]
  );

  const finalizeExamRef = useRef(finalizeExam);
  finalizeExamRef.current = finalizeExam;

  // Wall-clock tick for timer tooltip + countdown in Exam Mode
  useEffect(() => {
    const clock = setInterval(() => setNowClock(new Date()), 1000);
    return () => clearInterval(clock);
  }, []);

  useEffect(() => {
    if (mode !== 'exam' || isLocked || !assignment || duplicateTab) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finalizeExamRef.current('timeout');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [mode, isLocked, assignment?.id, duplicateTab]);

  // Single-Tab Enforcement (BroadcastChannel) in Exam Mode
  useEffect(() => {
    if (mode !== 'exam' || isLocked || !assignment || typeof BroadcastChannel === 'undefined') {
      return;
    }
    const ch = new BroadcastChannel(`ses_exam_lock_${assignment.id}`);
    broadcastRef.current = ch;
    ch.postMessage({ type: 'CLAIM_TAB', tabId: tabIdRef.current });

    ch.onmessage = (ev) => {
      if (ev.data?.type === 'CLAIM_TAB' && ev.data.tabId !== tabIdRef.current) {
        setDuplicateTab(true);
      }
    };

    return () => {
      ch.close();
      broadcastRef.current = null;
    };
  }, [mode, isLocked, assignment?.id]);

  // Ultra-Strict Focus Monitor in Exam Mode
  useEffect(() => {
    if (mode !== 'exam' || isLocked || !assignment || duplicateTab) return;

    const recordViolation = (reason: string, force = false) => {
      if (finalizedRef.current) return;
      const now = Date.now();
      if (!force && now - lastViolationAtRef.current < 1200) return;
      lastViolationAtRef.current = now;

      const timeStr = new Date().toLocaleTimeString('vi-VN', { hour12: false });
      setViolationLog((prev) => [...prev, { time: timeStr, reason }]);
      setViolations((prev) => {
        const next = prev + 1;
        if (next >= 3) {
          showToast(`Vi phạm 3/3 (${reason}). Bài thi đã tự động nộp và khóa.`, 'error');
          setTimeout(() => finalizeExamRef.current('violations'), 50);
        } else if (next === 2) {
          showToast(`Cảnh báo cuối 2/3 (${reason}): Thêm 1 lần vi phạm sẽ tự nộp bài!`, 'error');
        } else {
          showToast(`Cảnh báo Focus Monitor ${next}/3: ${reason}`, 'warn');
        }
        return next;
      });
    };

    const onVisibility = () => {
      if (document.hidden) recordViolation('Chuyển thẻ trình duyệt');
    };
    const onBlur = () => {
      recordViolation('Rời cửa sổ thi / mở ứng dụng khác');
    };
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && !finalizedRef.current) {
        setNeedsFullscreen(true);
        recordViolation('Thoát chế độ toàn màn hình', true);
      }
    };
    const onClipboard = (e: ClipboardEvent) => {
      e.preventDefault();
      recordViolation(`Thao tác ${e.type.toUpperCase()} không được phép`);
    };
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        recordViolation('Phát hiện phím chụp màn hình (PrintScreen)');
        return;
      }
      if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(k)) || ((e.ctrlKey || e.metaKey) && k === 'u')) {
        e.preventDefault();
        recordViolation('Phát hiện thao tác mở DevTools / xem mã nguồn');
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['s', '3', '4', '5'].includes(k)) {
        e.preventDefault();
        recordViolation('Phát hiện phím tắt chụp màn hình');
        return;
      }
      if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'v'].includes(k)) {
        e.preventDefault();
        recordViolation(`Phím tắt ${k.toUpperCase()} bị khóa trong chế độ thi`);
      }
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    const onPopState = () => {
      window.history.pushState({ examLock: true }, '');
      showToast('Nút Back bị vô hiệu hóa khi đang thi. Hãy dùng nút Thoát.', 'warn');
    };

    window.history.pushState({ examLock: true }, '');

    const devToolsTimer = setInterval(() => {
      if (window.screen.width >= 1024 && !document.hidden) {
        const wDiff = window.outerWidth - window.innerWidth;
        const hDiff = window.outerHeight - window.innerHeight;
        if (wDiff > 180 || hDiff > 180) {
          recordViolation('Phát hiện cửa sổ DevTools đang mở');
        }
      }
    }, 2500);

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('copy', onClipboard);
    document.addEventListener('cut', onClipboard);
    document.addEventListener('paste', onClipboard);
    document.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('popstate', onPopState);

    return () => {
      clearInterval(devToolsTimer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('copy', onClipboard);
      document.removeEventListener('cut', onClipboard);
      document.removeEventListener('paste', onClipboard);
      document.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('popstate', onPopState);
    };
  }, [mode, isLocked, assignment?.id, duplicateTab, showToast]);

  const handleCodeChange = (val: string | undefined) => {
    if (!currentQuestion || isLocked) return;
    const nextVal = val ?? '';
    setLocalCode(nextVal);
    if (editorSettings.autoSave) {
      saveDraft(currentQuestion.id, nextVal);
      setHasUnsavedChanges(false);
    } else {
      setHasUnsavedChanges(true);
    }
  };

  const handleManualSave = useCallback(() => {
    if (!currentQuestion) return;
    const code = editorRef.current?.getValue() ?? localCode;
    saveDraft(currentQuestion.id, code);
    setHasUnsavedChanges(false);
    const now = new Date();
    setSaveTick(
      `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(
        now.getSeconds()
      ).padStart(2, '0')}`
    );
    showToast(t('Đã lưu bản nháp vào trình duyệt', 'Saved draft to browser storage'));
  }, [currentQuestion, localCode, saveDraft, showToast, t]);

  const handleExecute = useCallback(() => {
    if (!assignment || !currentQuestion) return;
    if (!runtimeRef.current) {
      showToast(
        wasmError
          ? t('Trình chạy SQL bị lỗi tải WASM. Hãy bấm biểu tượng Wi-Fi để thử lại.', 'SQL engine failed to load. Click Wi-Fi icon to retry.')
          : t('Trình chạy SQL đang khởi tạo, thử lại sau giây lát.', 'SQL engine is still loading.'),
        'warn'
      );
      return;
    }

    const editor = editorRef.current;
    let codeToRun = editor?.getValue() ?? localCode;
    let isSelection = false;

    if (editor) {
      const sel = editor.getSelection();
      if (sel && !sel.isEmpty()) {
        const selected = editor.getModel()?.getValueInRange(sel);
        if (selected && selected.trim()) {
          codeToRun = selected;
          isSelection = true;
        }
      }
    }

    const res = runtimeRef.current.runCode(assignment, currentQuestion, codeToRun, isSelection);
    setResult(res);
    setShowResultPane(true);
    setShowExpectedTable(false);
    setStudentSchema(runtimeRef.current.getStudentSchema());
  }, [assignment, currentQuestion, localCode, wasmError, showToast, t]);

  const handleSubmitQuestion = () => {
    if (!assignment || !currentQuestion || isLocked) return;
    const code = editorRef.current?.getValue() ?? localCode;
    if (!code.trim()) {
      showToast(t('Vui lòng nhập SQL trước khi nộp câu này.', 'Please write SQL before submitting.'), 'warn');
      return;
    }

    let passed: boolean | undefined;
    if (runtimeRef.current) {
      const res = runtimeRef.current.runCode(assignment, currentQuestion, code, false);
      setResult(res);
      setShowResultPane(true);
      setStudentSchema(runtimeRef.current.getStudentSchema());
      passed = res.status === 'test_success' || res.status === 'exec_success';
    }

    const hadSubmission = Boolean(submissions[currentQuestion.id]);
    saveDraft(currentQuestion.id, code);
    setHasUnsavedChanges(false);
    submitQuestion(assignment.id, currentQuestion.id, code, passed);
    showToast(
      hadSubmission
        ? t('Đã nộp lại phiên bản mới cho câu hỏi này!', 'Resubmitted successfully!')
        : passed === false
        ? t('Đã lưu bài nộp (kết quả chưa khớp đáp án, hãy kiểm tra lại).', 'Submitted (test failed — please review output).')
        : t('Đã nộp câu hỏi thành công!', 'Submitted question successfully!'),
      passed === false ? 'warn' : 'success'
    );
  };

  const replaceEditorContentUndoable = useCallback((nextText: string) => {
    const editor = editorRef.current;
    const model = editor?.getModel();
    if (editor && model) {
      editor.pushUndoStop();
      editor.executeEdits('user-action', [
        { range: model.getFullModelRange(), text: nextText, forceMoveMarkers: true },
      ]);
      editor.pushUndoStop();
      editor.focus();
    } else {
      setLocalCode(nextText);
    }
  }, []);

  const handleResetQuestion = () => {
    if (!currentQuestion || isLocked) return;
    if (!window.confirm(t('Xóa nội dung đang soạn của câu hiện tại?', 'Reset editor content for this question?'))) {
      return;
    }
    replaceEditorContentUndoable('');
    saveDraft(currentQuestion.id, '');
    setHasUnsavedChanges(false);
    setResult(null);
  };

  const handleSubmitWholeExam = () => {
    finalizeExam('manual');
  };

  const handleDownloadSingleSql = () => {
    if (!assignment) return;
    const content = assignment.questions
      .map((q) => {
        const sub = submissions[q.id];
        return `-- ${q.title} (${q.points} đ)\n${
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
    setDownloadMenuOpen(false);
  };

  const handleDownloadZipSql = async () => {
    if (!assignment) return;
    const zip = new JSZip();
    for (const q of assignment.questions) {
      const sub = submissions[q.id];
      const safeName = q.title.replace(/[^a-zA-Z0-9_-]+/g, '_');
      zip.file(
        `${String(q.index).padStart(2, '0')}_${safeName}.sql`,
        sub ? sub.code : `-- Thiết bị này chưa lưu bản code đã nộp.\n`
      );
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${assignment.dbName}_${assignment.code || assignment.id}.zip`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloadMenuOpen(false);
  };

  const completionDispRef = useRef<{ dispose: () => void } | null>(null);
  const handleExecuteRef = useRef(handleExecute);
  handleExecuteRef.current = handleExecute;
  const handleManualSaveRef = useRef(handleManualSave);
  handleManualSaveRef.current = handleManualSave;

  useEffect(() => {
    return () => {
      completionDispRef.current?.dispose();
    };
  }, []);

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      handleExecuteRef.current();
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      handleManualSaveRef.current();
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.UpArrow, () => {
      editor.trigger('keyboard', 'cursorUpSelect', null);
    });
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.DownArrow, () => {
      editor.trigger('keyboard', 'cursorDownSelect', null);
    });

    completionDispRef.current?.dispose();
    const keywords = [
      'SELECT', 'DISTINCT', 'TOP', 'WITH TIES', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN',
      'RIGHT JOIN', 'ON', 'GROUP BY', 'HAVING', 'ORDER BY', 'ASC', 'DESC', 'AS', 'AND', 'OR',
      'NOT', 'IN', 'BETWEEN', 'LIKE', 'IS NULL', 'IS NOT NULL', 'EXISTS', 'NOT EXISTS',
      'INTERSECT', 'EXCEPT', 'UNION', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'YEAR', 'MONTH',
      'DAY', 'DATEPART', 'QUARTER', 'ISNULL', 'LEN', 'LEFT', 'RIGHT', 'GETDATE',
      'CREATE TABLE', 'ALTER TABLE', 'ADD', 'ALTER COLUMN', 'DROP COLUMN', 'ADD CONSTRAINT',
      'PRIMARY KEY', 'FOREIGN KEY', 'REFERENCES', 'CHECK', 'CREATE TRIGGER', 'FOR INSERT, UPDATE',
      'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'RAISERROR', 'ROLLBACK TRANSACTION',
      'CHAR', 'VARCHAR', 'INT', 'SMALLDATETIME', 'MONEY', 'FLOAT',
    ];
    const tableNames = assignment?.tables.map((tbl) => tbl.name) ?? [];
    const columnNames = Array.from(
      new Set(assignment?.tables.flatMap((tbl) => tbl.columns.map((c) => c.name)) ?? [])
    );

    completionDispRef.current = monaco.languages.registerCompletionItemProvider('sql', {
      provideCompletionItems: (
        model: Parameters<Parameters<typeof monaco.languages.registerCompletionItemProvider>[1]['provideCompletionItems']>[0],
        position: Parameters<Parameters<typeof monaco.languages.registerCompletionItemProvider>[1]['provideCompletionItems']>[1]
      ) => {
        const word = model.getWordUntilPosition(position);
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        };
        return {
          suggestions: [
            ...keywords.map((kw) => ({
              label: kw,
              kind: monaco.languages.CompletionItemKind.Keyword,
              insertText: kw,
              range,
            })),
            ...tableNames.map((tbl) => ({
              label: tbl,
              kind: monaco.languages.CompletionItemKind.Struct,
              insertText: tbl,
              detail: 'Table',
              range,
            })),
            ...columnNames.map((col) => ({
              label: col,
              kind: monaco.languages.CompletionItemKind.Field,
              insertText: col,
              detail: 'Column',
              range,
            })),
          ],
        };
      },
    });
  };

  // Drag resizers
  const containerRef = useRef<HTMLDivElement>(null);
  const rightPaneRef = useRef<HTMLDivElement>(null);

  const startHorizontalResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const onMove = (ev: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setLeftWidthPct(Math.min(65, Math.max(25, pct)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const startVerticalResize = (e: React.MouseEvent) => {
    e.preventDefault();
    const onMove = (ev: MouseEvent) => {
      if (!rightPaneRef.current) return;
      const rect = rightPaneRef.current.getBoundingClientRect();
      const bottomPct = ((rect.bottom - ev.clientY) / rect.height) * 100;
      setResultHeightPct(Math.min(72, Math.max(18, bottomPct)));
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  if (!assignment || !currentQuestion) {
    return (
      <div className="flex h-screen items-center justify-center bg-background text-foreground">
        <div className="text-center">
          <p className="text-lg font-semibold">Không tìm thấy bài thi</p>
          <button
            onClick={() => navigate('/student/classes')}
            className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground"
          >
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  const formatTimer = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const goToQuestion = (idx: number) => {
    setCurrentIdx(idx);
    setDropdownOpen(false);
    const q = assignment.questions[idx];
    if (q) {
      setSearchParams({ mode, q: q.id });
    }
  };

  const isSubmittedCurrent = Boolean(submissions[currentQuestion.id]);

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-background text-foreground">
      {/* Toast notification */}
      {toastMsg && (
        <div
          className={`fixed top-16 right-4 z-[80] flex max-w-sm items-center gap-2 rounded-xl border px-4 py-2.5 text-sm shadow-xl ${
            toastKind === 'error'
              ? 'border-rose-500/40 bg-rose-950/90 text-rose-100'
              : toastKind === 'warn'
              ? 'border-amber-500/40 bg-amber-950/90 text-amber-100'
              : 'bg-popover text-foreground'
          }`}
        >
          {toastKind === 'error' ? (
            <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
          ) : toastKind === 'warn' ? (
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          )}
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Workspace Header Bar */}
      <header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b bg-card/80 px-3">
        <div className="flex min-w-0 flex-1 items-center gap-1.5">
          <button
            disabled={currentIdx === 0}
            onClick={() => goToQuestion(currentIdx - 1)}
            title={t('Câu trước', 'Previous question')}
            className="shrink-0 rounded-lg p-1.5 text-muted-foreground hover:bg-secondary disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            disabled={currentIdx === assignment.questions.length - 1}
            onClick={() => goToQuestion(currentIdx + 1)}
            title={t('Câu tiếp theo', 'Next question')}
            className="shrink-0 rounded-lg p-1.5 text-muted-foreground hover:bg-secondary disabled:opacity-35"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          {/* Question Selector Dropdown */}
          <div className="relative min-w-0 max-w-[300px]">
            <button
              onClick={() => setDropdownOpen((v) => !v)}
              className="flex w-full min-w-0 items-center gap-2 rounded-lg border bg-background px-2.5 py-1 text-sm font-medium hover:bg-secondary"
            >
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold">
                {currentQuestion.index}
              </span>
              <span className="min-w-0 flex-1 truncate text-left">
                {currentQuestion.title}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            </button>

            {dropdownOpen && (
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              />
            )}
            {dropdownOpen && (
              <div className="absolute top-10 left-0 z-50 max-h-96 w-80 overflow-y-auto rounded-xl border bg-popover p-1.5 shadow-2xl sm:w-96">
                {assignment.questions.map((q, i) => {
                  const sub = submissions[q.id];
                  const active = i === currentIdx;
                  return (
                    <button
                      key={q.id}
                      onClick={() => goToQuestion(i)}
                      className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                        active ? 'bg-primary/15 text-primary' : 'hover:bg-secondary'
                      }`}
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-foreground">
                        {q.index}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-medium">{q.title}</div>
                        <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                          <span>
                            {q.points} {t('điểm', 'points')}
                          </span>
                          {sub && (
                            <span className="text-emerald-500">
                              · {t('Đã nộp', 'Submitted')} · {sub.submittedAt}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <span className="hidden shrink-0 whitespace-nowrap rounded-full bg-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary lg:inline-block">
            {currentQuestion.points} {t('điểm', 'points')}
          </span>
        </div>

        {/* Right Header Controls */}
        <div className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
          {/* Timer / Mode badge (hover shows current wall-clock time) */}
          <div
            title={`${t('Giờ hiện tại:', 'Current time:')} ${nowClock.toLocaleTimeString('vi-VN', {
              hour12: false,
            })} · ${nowClock.toLocaleDateString('vi-VN')}`}
            className={`hidden shrink-0 cursor-default items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-semibold md:flex ${
              isLocked
                ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                : mode === 'exam'
                ? 'border-rose-500/30 bg-rose-500/15 text-rose-400'
                : 'border-border bg-secondary text-muted-foreground'
            }`}
          >
            <Clock className="h-3.5 w-3.5 shrink-0" />
            {isLocked
              ? t('Đã nộp bài', 'Submitted')
              : mode === 'exam'
              ? formatTimer(secondsLeft)
              : t('Ôn tập', 'Practice')}
          </div>

          {/* Download code dropdown */}
          <div className="relative shrink-0">
            <button
              onClick={() => setDownloadMenuOpen((v) => !v)}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border bg-background px-2.5 py-1 text-xs font-medium hover:bg-secondary"
            >
              <Download className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden xl:inline">{t('Tải code', 'Download code')}</span>
            </button>
            {downloadMenuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setDownloadMenuOpen(false)} />
                <div className="absolute top-9 right-0 z-50 w-44 rounded-xl border bg-popover p-1.5 shadow-xl">
                  <button
                    onClick={handleDownloadSingleSql}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-secondary"
                  >
                    {t('Tải file .sql', 'Download .sql')}
                  </button>
                  <button
                    onClick={handleDownloadZipSql}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs hover:bg-secondary"
                  >
                    {t('Tải file .zip', 'Download .zip')}
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Submit Exam or Submitted pill */}
          {isLocked ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              {t('Đã nộp', 'Submitted')}
            </span>
          ) : (
            <button
              onClick={() => setSubmitExamModalOpen(true)}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground hover:opacity-90"
            >
              <Send className="h-3.5 w-3.5 shrink-0" />
              {t('Nộp bài thi', 'Submit Exam')}
            </button>
          )}

          <button
            onClick={() => {
              if (mode === 'exam' && !isLocked) {
                setExitModalOpen(true);
              } else {
                navigate(`/student/assignments/${assignment.id}`);
              }
            }}
            className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden sm:inline">{t('Thoát', 'Exit')}</span>
          </button>

          <button
            onClick={toggleTheme}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            {theme === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
          <button
            onClick={toggleLang}
            className="rounded-lg px-2 py-1 text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            {lang.toUpperCase()}
          </button>
        </div>
      </header>

      {/* Submitted / Near-max Violation Banner */}
      {isLocked && (
        <div className="flex shrink-0 items-center justify-center gap-2 border-b border-emerald-500/30 bg-emerald-500/15 px-4 py-1.5 text-xs font-medium text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>
            {t(
              'Bài làm này đã được nộp. Bạn có thể xem lại câu trả lời nhưng không thể chỉnh sửa.',
              'This assignment has been submitted. You can review your answers but cannot make changes.'
            )}
          </span>
        </div>
      )}
      {!isLocked && mode === 'exam' && violations === 2 && (
        <div className="flex shrink-0 items-center justify-center gap-2 border-b border-rose-500/40 bg-rose-500/15 px-4 py-1.5 text-xs font-semibold text-rose-400">
          <AlertTriangle className="h-3.5 w-3.5" />
          <span>
            {t(
              'Cảnh báo đỏ (2/3): Thêm 1 lần vi phạm nữa bài thi sẽ tự động nộp và khóa lại!',
              'Final Warning (2/3): One more violation will auto-submit and lock your exam!'
            )}
          </span>
        </div>
      )}

      {/* Split Workspace Main Area */}
      <div ref={containerRef} className="flex min-h-0 flex-1 overflow-hidden">
        {/* LEFT PANE: Question & Schema */}
        <section
          style={{ width: `${leftWidthPct}%` }}
          className="relative flex min-w-[260px] flex-col overflow-hidden border-r bg-background"
        >
          {/* Subtle student watermark in Exam Mode */}
          {mode === 'exam' && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden opacity-[0.035] select-none">
              <div className="-rotate-24 text-center font-mono text-2xl font-bold tracking-widest">
                {user.email} · {assignment.code || assignment.dbName}
              </div>
            </div>
          )}

          {/* 2-Tab Switcher */}
          <div className="shrink-0 p-3 pb-2">
            <div className="grid grid-cols-2 rounded-lg bg-muted p-1">
              <button
                onClick={() => setLeftTab('question')}
                className={`rounded-md py-1.5 text-sm font-medium transition ${
                  leftTab === 'question'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t('Đề bài', 'Question')}
              </button>
              <button
                onClick={() => setLeftTab('schema')}
                className={`rounded-md py-1.5 text-sm font-medium transition ${
                  leftTab === 'schema'
                    ? 'bg-background text-foreground shadow-xs'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {t('Lược đồ', 'Schema')}
              </button>
            </div>
          </div>

          {/* Tab Content */}
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
            {leftTab === 'question' ? (
              <div className="space-y-4">
                <div>
                  <div className="mb-1.5 text-xs font-semibold text-muted-foreground">
                    {t('Nội dung câu hỏi', 'Question Content')}
                  </div>
                  <div className="rounded-xl border bg-card p-4 text-sm leading-relaxed">
                    {currentQuestion.prompt}
                  </div>
                </div>

                {/* Practice Mode Reference Answer Collapsible */}
                {mode === 'practice' && (
                  <div className="rounded-xl border bg-card/60">
                    <button
                      onClick={() => setShowReferenceHint((v) => !v)}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-semibold text-primary hover:bg-secondary/40"
                    >
                      <span className="flex items-center gap-1.5">
                        {showReferenceHint ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {showReferenceHint
                          ? t('Ẩn đáp án tham khảo', 'Hide reference SQL')
                          : t('Xem đáp án gợi ý (Chế độ Ôn tập)', 'Show reference SQL (Practice Mode)')}
                      </span>
                      <ChevronDown className={`h-3.5 w-3.5 transition ${showReferenceHint ? 'rotate-180' : ''}`} />
                    </button>
                    {showReferenceHint && (
                      <div className="border-t p-3">
                        <pre className="overflow-x-auto rounded-lg bg-[#1e1e1e] p-3 font-mono text-xs text-zinc-100">
                          {currentQuestion.referenceSql}
                        </pre>
                        {!isLocked && (
                          <button
                            onClick={() => {
                              replaceEditorContentUndoable(currentQuestion.referenceSql);
                              saveDraft(currentQuestion.id, currentQuestion.referenceSql);
                              setHasUnsavedChanges(false);
                            }}
                            className="mt-2 rounded-lg border bg-background px-2.5 py-1 text-xs font-medium hover:bg-secondary"
                          >
                            {t('Chép vào trình soạn thảo', 'Copy to editor')}
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div>
                  <div className="mb-1.5 text-xs font-semibold text-muted-foreground">
                    {t('Mô tả cơ sở dữ liệu', 'Database Description')}
                  </div>
                  <div className="space-y-4 rounded-xl border bg-card p-4 text-sm leading-relaxed">
                    <p>{assignment.descriptionIntro}</p>
                    {assignment.tables.map((tbl) => (
                      <div key={tbl.name} className="space-y-1">
                        <div>
                          <span className="font-bold">{tbl.name}</span>{' '}
                          <span className="text-muted-foreground">(</span>
                          {tbl.columns.map((c, idx) => (
                            <span key={c.name}>
                              <span className={c.pk ? 'underline decoration-primary underline-offset-2 font-medium' : ''}>
                                {c.name}
                              </span>
                              {idx < tbl.columns.length - 1 ? ', ' : ''}
                            </span>
                          ))}
                          <span className="text-muted-foreground">)</span>
                        </div>
                        {tbl.description && (
                          <p className="text-xs italic text-muted-foreground">{tbl.description}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div>
                  <h3 className="mb-2.5 text-sm font-semibold">
                    {t('Lược đồ cơ sở dữ liệu', 'Database Schema')} ·{' '}
                    <span className="text-primary">{assignment.schemaLabel}</span>
                  </h3>
                  <div className="space-y-2">
                    {assignment.tables.map((tbl) => {
                      const isOpen = expandedTables[tbl.name] ?? true;
                      return (
                        <div key={tbl.name} className="overflow-hidden rounded-xl border bg-card">
                          <button
                            onClick={() =>
                              setExpandedTables((prev) => ({ ...prev, [tbl.name]: !isOpen }))
                            }
                            className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-secondary/50"
                          >
                            <span className="flex items-center gap-2">
                              <ChevronDown className={`h-3.5 w-3.5 transition ${isOpen ? '' : '-rotate-90'}`} />
                              <span>{tbl.name}</span>
                            </span>
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-secondary px-1.5 text-[11px]">
                              {tbl.columns.length}
                            </span>
                          </button>

                          {isOpen && (
                            <div className="divide-y border-t text-xs">
                              {tbl.columns.map((c) => (
                                <div key={c.name} className="flex items-center justify-between px-3.5 py-2">
                                  <span className="flex items-center gap-2 font-mono">
                                    {c.pk && <KeyRound className="h-3.5 w-3.5 text-amber-400" />}
                                    <span className="font-medium">{c.name}</span>
                                  </span>
                                  <span className="font-mono text-muted-foreground">{c.type}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Instances (3 rows per table) */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="text-sm font-semibold">{t('Dữ liệu mẫu', 'Instances')}</h3>
                    <span className="text-[11px] text-muted-foreground">
                      {t('Tối đa 3 dòng/bảng', 'Up to 3 rows/table')}
                    </span>
                  </div>
                  <div className="space-y-3">
                    {sampleInstances.map((sample) => (
                      <div key={sample.name} className="overflow-hidden rounded-xl border bg-card">
                        <div className="flex items-center justify-between border-b bg-secondary/40 px-3 py-2 text-xs font-semibold">
                          <span>{sample.name}</span>
                          <span className="text-[11px] font-normal text-muted-foreground">
                            {sample.rows.length} {t('dòng', 'rows')}
                          </span>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left font-mono text-[11px]">
                            <thead>
                              <tr className="border-b bg-muted/40">
                                {sample.columns.map((col) => (
                                  <th key={col} className="px-2.5 py-1.5 font-semibold whitespace-nowrap">
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {sample.rows.map((r, rIdx) => (
                                <tr key={rIdx}>
                                  {r.map((cell, cIdx) => (
                                    <td key={cIdx} className="px-2.5 py-1.5 whitespace-nowrap text-muted-foreground">
                                      {cell === null ? 'NULL' : String(cell)}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Focus Monitor Status Bar in Exam Mode */}
          {mode === 'exam' && (
            <div className="relative flex shrink-0 items-center justify-between border-t bg-card px-3 py-1.5 text-xs">
              {violationPopoverOpen && (
                <div className="absolute right-3 bottom-9 left-3 z-40 rounded-xl border bg-popover p-3 shadow-xl">
                  <div className="mb-1.5 flex items-center justify-between font-semibold">
                    <span>{t('Nhật ký Focus Monitor', 'Focus Monitor Log')}</span>
                    <button
                      onClick={() => setViolationPopoverOpen(false)}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  {violationLog.length === 0 ? (
                    <div className="text-emerald-500">
                      {t('Chưa có vi phạm nào. Hãy giữ tập trung!', 'No violations yet. Stay focused!')}
                    </div>
                  ) : (
                    <ul className="max-h-32 space-y-1 overflow-y-auto text-[11px] text-amber-400">
                      {violationLog.map((v, idx) => (
                        <li key={idx}>
                          [{v.time}] {v.reason}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              <button
                onClick={() => setViolationPopoverOpen((v) => !v)}
                className="flex w-full items-center justify-between text-left hover:opacity-80"
              >
                <span className="flex items-center gap-1.5 font-medium text-amber-400">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  Focus Monitor
                </span>
                <span className="rounded bg-secondary px-2 py-0.5 font-mono font-semibold">
                  {violations}/3
                </span>
              </button>
            </div>
          )}
        </section>

        {/* Horizontal Resize Handle */}
        <div
          onMouseDown={startHorizontalResize}
          className="group flex w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-border/60 transition hover:bg-primary/60"
        >
          <div className="h-8 w-0.5 rounded-full bg-muted-foreground/50 group-hover:bg-primary" />
        </div>

        {/* RIGHT PANE: Toolbar + Monaco + Result + Action Bar */}
        <section ref={rightPaneRef} className="flex min-w-0 flex-1 flex-col overflow-hidden bg-[#1e1e1e]">
          {/* Editor Toolbar (#252526 in dark) */}
          <div
            className={`flex h-10 shrink-0 items-center justify-between gap-2 overflow-x-auto border-b px-3 text-xs whitespace-nowrap ${
              theme === 'dark'
                ? 'border-[#3c3c3c] bg-[#252526] text-zinc-300'
                : 'border-border bg-secondary text-foreground'
            }`}
          >
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  if (wasmError || !sqlReady) loadSqlEngine();
                }}
                title={
                  wasmError
                    ? `Lỗi tải SQL WASM: ${wasmError} (Bấm để tải lại)`
                    : sqlReady
                    ? 'SQL Engine Ready'
                    : 'Đang tải SQL Engine (WASM)...'
                }
                className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-1 hover:bg-white/10 ${
                  wasmError ? 'text-rose-400' : sqlReady ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                <Wifi className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={handleManualSave}
                title={
                  hasUnsavedChanges
                    ? 'Có thay đổi chưa lưu — bấm Ctrl+S để lưu'
                    : saveTick
                    ? `Đã lưu lúc ${saveTick} (Ctrl+S)`
                    : 'Lưu nháp (Ctrl+S)'
                }
                className={`relative shrink-0 rounded-md p-1.5 hover:bg-white/10 ${
                  hasUnsavedChanges ? 'text-amber-400' : 'text-emerald-400'
                }`}
              >
                <Save className="h-3.5 w-3.5" />
                {hasUnsavedChanges && (
                  <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-amber-400" />
                )}
              </button>

              <button
                onClick={() => setSubmittedModalOpen(true)}
                title={t('Xem code đã nộp', 'Submitted code')}
                className="shrink-0 rounded-md p-1.5 hover:bg-white/10"
              >
                <FileCheck2 className="h-3.5 w-3.5" />
              </button>

              <button
                onClick={() => {
                  if (runtimeRef.current) {
                    setStudentSchema(runtimeRef.current.getStudentSchema());
                  }
                  setSchemaModalOpen(true);
                }}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 font-medium text-primary hover:bg-white/10"
              >
                <Database className="h-3.5 w-3.5 shrink-0" />
                <span>{t('Xem lược đồ của bạn', 'View your schema')}</span>
              </button>
            </div>

            <div className="relative flex shrink-0 items-center gap-1">
              <button
                onClick={() => setHelpModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-white/10"
              >
                <HelpCircle className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('Hướng dẫn', 'Help')}</span>
              </button>

              <button
                onClick={handleResetQuestion}
                disabled={isLocked}
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 hover:bg-white/10 disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">{t('Đặt lại', 'Reset')}</span>
              </button>

              <button
                onClick={() => setSettingsOpen((v) => !v)}
                className="rounded-md p-1.5 hover:bg-white/10"
                title={t('Cài đặt trình soạn thảo', 'Editor Settings')}
              >
                <Settings2 className="h-3.5 w-3.5" />
              </button>

              {settingsOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setSettingsOpen(false)} />
                  <div className="absolute top-9 right-0 z-50 w-64 rounded-xl border bg-popover p-3 text-foreground shadow-xl">
                    <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold">
                      <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
                      {t('Cài đặt trình soạn thảo', 'Editor Settings')}
                    </div>
                    <label className="flex cursor-pointer items-center justify-between py-1.5 text-xs">
                      <span>Local Auto Save</span>
                      <input
                        type="checkbox"
                        checked={editorSettings.autoSave}
                        onChange={(e) => updateEditorSettings({ autoSave: e.target.checked })}
                        className="accent-primary"
                      />
                    </label>
                    <label className="flex cursor-pointer items-center justify-between py-1.5 text-xs">
                      <span>SQL Auto Complete</span>
                      <input
                        type="checkbox"
                        checked={editorSettings.autoComplete}
                        onChange={(e) => updateEditorSettings({ autoComplete: e.target.checked })}
                        className="accent-primary"
                      />
                    </label>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Monaco SQL Editor */}
          <div className="min-h-0 flex-1">
            <Editor
              height="100%"
              path={`${assignment.id}/${currentQuestion.id}.sql`}
              keepCurrentModel={true}
              defaultLanguage="sql"
              theme={theme === 'dark' ? 'vs-dark' : 'light'}
              defaultValue={initialQuestionCode}
              onChange={handleCodeChange}
              onMount={handleEditorMount}
              options={{
                readOnly: isLocked,
                minimap: { enabled: false },
                fontSize: 13.5,
                fontFamily: '"JetBrains Mono", Menlo, monospace',
                lineNumbers: 'on',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                quickSuggestions: editorSettings.autoComplete,
                suggestOnTriggerCharacters: editorSettings.autoComplete,
                tabSize: 2,
                padding: { top: 12 },
              }}
            />
          </div>

          {/* Result Panel (Vertical Split) */}
          {showResultPane && result && (
            <>
              <div
                onMouseDown={startVerticalResize}
                className="flex h-1.5 shrink-0 cursor-row-resize items-center justify-center bg-border/60 hover:bg-primary/60"
              >
                <div className="h-0.5 w-10 rounded-full bg-muted-foreground/60" />
              </div>

              <div
                style={{ height: `${resultHeightPct}%` }}
                className="flex min-h-[120px] shrink-0 flex-col overflow-hidden bg-card text-foreground"
              >
                <div className="flex shrink-0 items-center justify-between border-b px-4 py-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <span>{result.durationMs}ms</span>
                    {result.isSelection && (
                      <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px]">
                        ({t('đoạn mã được chọn', 'selected code')})
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => setShowResultPane(false)}
                    className="rounded p-1 hover:bg-secondary"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 text-sm">
                  {/* Status Banner */}
                  <div>
                    <div
                      className={`flex items-center gap-2 font-semibold ${
                        result.status === 'test_success' || result.status === 'exec_success'
                          ? 'text-emerald-500'
                          : 'text-rose-400'
                      }`}
                    >
                      {result.status === 'test_success' || result.status === 'exec_success' ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        <XCircle className="h-4 w-4" />
                      )}
                      <span>
                        {result.message}{' '}
                        {result.status === 'test_success' || result.status === 'exec_success'
                          ? '🎉'
                          : '😞'}
                      </span>
                    </div>
                    {result.detail && (
                      <p className="mt-1 text-xs text-muted-foreground">{result.detail}</p>
                    )}
                    {result.warning && (
                      <p className="mt-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-400">
                        {result.warning}
                      </p>
                    )}
                    {result.affectedRows !== undefined && !result.columns && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        ~ {result.affectedRows} {t('dòng bị ảnh hưởng', 'rows affected')} ~
                      </p>
                    )}
                  </div>

                  {/* Error troubleshooting box */}
                  {result.errorTip && (
                    <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs">
                      <div className="font-semibold text-rose-400">{result.errorTip.title}</div>
                      <div className="mt-1 text-muted-foreground">
                        <strong>Nguyên nhân:</strong> {result.errorTip.cause}
                      </div>
                      <div className="mt-1 text-muted-foreground">
                        <strong>Gợi ý sửa:</strong> {result.errorTip.fix}
                      </div>
                    </div>
                  )}

                  {/* Query Output Table */}
                  {result.columns && (
                    <div>
                      <div className="mb-1.5 text-xs font-semibold">
                        {t('Kết quả của bạn', 'Your Result')} ({result.rows?.length ?? 0} {t('dòng', 'rows')})
                      </div>
                      {result.rows && result.rows.length > 0 ? (
                        <div className="overflow-x-auto rounded-xl border">
                          <table className="w-full text-left font-mono text-xs">
                            <thead>
                              <tr className="border-b bg-secondary/50">
                                <th className="w-10 px-3 py-1.5 text-muted-foreground">#</th>
                                {result.columns.map((col) => (
                                  <th key={col} className="px-3 py-1.5 font-semibold whitespace-nowrap">
                                    {col}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {result.rows.map((row, idx) => (
                                <tr key={idx} className="hover:bg-secondary/30">
                                  <td className="px-3 py-1.5 text-muted-foreground">{idx + 1}</td>
                                  {row.map((val, cIdx) => (
                                    <td key={cIdx} className="px-3 py-1.5 whitespace-nowrap">
                                      {val === null ? (
                                        <span className="italic text-muted-foreground">NULL</span>
                                      ) : (
                                        String(val)
                                      )}
                                    </td>
                                  ))}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
                          {t('Không có dữ liệu trả về.', 'No rows returned.')}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Practice Mode Expected Result Comparison */}
                  {mode === 'practice' &&
                    result.status === 'test_fail' &&
                    result.expectedColumns && (
                      <div>
                        <button
                          onClick={() => setShowExpectedTable((v) => !v)}
                          className="text-xs font-semibold text-primary hover:underline"
                        >
                          {showExpectedTable
                            ? t('Ẩn kết quả mong đợi', 'Hide expected result')
                            : t('Xem bảng kết quả mong đợi để đối chiếu', 'Show expected result table')}
                        </button>
                        {showExpectedTable && result.expectedRows && (
                          <div className="mt-2 overflow-x-auto rounded-xl border border-primary/30">
                            <table className="w-full text-left font-mono text-xs">
                              <thead>
                                <tr className="border-b bg-primary/10">
                                  <th className="w-10 px-3 py-1.5 text-muted-foreground">#</th>
                                  {result.expectedColumns.map((col) => (
                                    <th key={col} className="px-3 py-1.5 font-semibold whitespace-nowrap">
                                      {col}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y">
                                {result.expectedRows.map((row, idx) => (
                                  <tr key={idx}>
                                    <td className="px-3 py-1.5 text-muted-foreground">{idx + 1}</td>
                                    {row.map((val, cIdx) => (
                                      <td key={cIdx} className="px-3 py-1.5 whitespace-nowrap">
                                        {val === null ? 'NULL' : String(val)}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    )}
                </div>
              </div>
            </>
          )}

          {/* Bottom Action Bar */}
          <div
            className={`flex h-12 shrink-0 items-center justify-between border-t px-3 ${
              theme === 'dark'
                ? 'border-[#3c3c3c] bg-[#252526] text-zinc-300'
                : 'border-border bg-card text-foreground'
            }`}
          >
            <div className="hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
              <kbd className="rounded border bg-background px-1.5 py-0.5 font-mono text-[11px]">Ctrl</kbd>
              <span>+</span>
              <kbd className="rounded border bg-background px-1.5 py-0.5 font-mono text-[11px]">Enter</kbd>
              <span>{t('để thực thi', 'to execute')}</span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button
                onClick={handleExecute}
                disabled={!sqlReady}
                className="inline-flex items-center gap-1.5 rounded-lg border bg-background px-4 py-1.5 text-xs font-semibold hover:bg-secondary disabled:opacity-40"
              >
                <Play className="h-3.5 w-3.5" />
                {t('Thực thi', 'Execute')}
              </button>

              <button
                onClick={handleSubmitQuestion}
                disabled={isLocked}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
                {isSubmittedCurrent ? t('Nộp lại', 'Resubmit') : t('Nộp bài', 'Submit')}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Modals */}
      <SubmittedCodeModal
        open={submittedModalOpen}
        onClose={() => setSubmittedModalOpen(false)}
        submission={submissions[currentQuestion.id]}
        questionTitle={currentQuestion.title}
      />

      <YourSchemaModal
        open={schemaModalOpen}
        onClose={() => setSchemaModalOpen(false)}
        schema={studentSchema}
        onReload={() => {
          if (runtimeRef.current) {
            setStudentSchema(runtimeRef.current.getStudentSchema());
          }
        }}
        onResetDb={() => {
          if (runtimeRef.current) {
            runtimeRef.current.resetStudentDb();
            setStudentSchema(runtimeRef.current.getStudentSchema());
            showToast(t('Đã xóa toàn bộ bảng thực hành vừa tạo.', 'Practice database reset.'));
          }
        }}
      />

      <HelpGuidelinesModal open={helpModalOpen} onClose={() => setHelpModalOpen(false)} />

      <FullscreenGateModal
        open={needsFullscreen && mode === 'exam' && !isLocked}
        violations={violations}
        maxViolations={3}
        onEnterFullscreen={() => {
          document.documentElement
            .requestFullscreen()
            .then(() => setNeedsFullscreen(false))
            .catch(() => setNeedsFullscreen(false));
        }}
        onSwitchPractice={() => {
          setMode('practice');
          setNeedsFullscreen(false);
          setSearchParams({ mode: 'practice', q: currentQuestion.id });
        }}
      />

      <ConfirmSubmitExamModal
        open={submitExamModalOpen}
        title={t('Xác nhận nộp bài thi?', 'Confirm Exam Submission?')}
        message={t(
          'Hệ thống sẽ chốt bài làm của bạn (tự động gửi kèm các câu đang soạn dở chưa nộp). Bạn có chắc chắn muốn nộp bài thi?',
          'This will finalize your exam and auto-submit any unsaved drafts with code. Continue?'
        )}
        confirmLabel={t('Nộp bài', 'Submit')}
        onConfirm={handleSubmitWholeExam}
        onCancel={() => setSubmitExamModalOpen(false)}
      />

      <ConfirmSubmitExamModal
        open={exitModalOpen}
        title={t('Thoát màn hình thi?', 'Exit Exam?')}
        message={t(
          'Bạn có muốn nộp bài và thoát, hay quay lại tiếp tục làm bài?',
          'Do you want to submit & exit, or return to the exam?'
        )}
        confirmLabel={t('Nộp và thoát', 'Submit & Exit')}
        onConfirm={() => {
          finalizeExam('manual');
        }}
        onCancel={() => setExitModalOpen(false)}
      />

      <DuplicateTabModal
        open={duplicateTab && mode === 'exam' && !isLocked}
        onTakeOver={() => {
          setDuplicateTab(false);
          broadcastRef.current?.postMessage({ type: 'CLAIM_TAB', tabId: tabIdRef.current });
        }}
        onGoBack={() => navigate(`/student/assignments/${assignment.id}`)}
      />

      <ExamSummaryModal
        open={summaryModalOpen}
        reason={summaryReason}
        submittedCount={summaryStats.submitted}
        passedCount={summaryStats.passed}
        totalQuestions={assignment.questions.length}
        score={summaryStats.score}
        maxScore={summaryStats.maxScore}
        violations={violations}
        isExamMode={mode === 'exam'}
        onDownloadSql={handleDownloadSingleSql}
        onDownloadZip={handleDownloadZipSql}
        onReview={() => setSummaryModalOpen(false)}
        onBackDetail={() => navigate(`/student/assignments/${assignment.id}`)}
      />
    </div>
  );
}
