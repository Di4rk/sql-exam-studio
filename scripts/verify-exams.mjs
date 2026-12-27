import fs from 'node:fs';
import path from 'node:path';
import { createServer } from 'vite';
import initSqlJs from 'sql.js';

const root = process.cwd();
const vite = await createServer({
  root,
  server: { middlewareMode: true },
  appType: 'custom',
  optimizeDeps: { noDiscovery: true },
});

try {
  const { ASSIGNMENTS } = await vite.ssrLoadModule('/src/data/index.ts');
  const { AssignmentRuntime } = await vite.ssrLoadModule('/src/engine/tsqlEngine.ts');

  const wasmBinary = fs.readFileSync(path.join(root, 'public/sql-wasm.wasm'));
  const SQL = await initSqlJs({ wasmBinary });

  let failures = 0;
  let totalChecked = 0;

  const cteRegex = /\bWITH\s+(?:RECURSIVE\s+)?[A-Za-z_[\]"][A-Za-z0-9_[\]"]*\s*(?:\([^)]*\))?\s+AS\s*\(/i;

  for (const a of ASSIGNMENTS) {
    const rt = new AssignmentRuntime(SQL);
    try {
      for (const q of a.questions) {
        totalChecked++;
        if (cteRegex.test(q.referenceSql)) {
          failures++;
          console.error(`[CTE-FOUND] ${a.code || a.id} | ${q.title}: referenceSql still uses CTE`);
        }
        const res1 = rt.runCode(a, q, q.referenceSql, false);
        const res2 = rt.runCode(a, q, q.referenceSql, false);
        if (res1.status !== 'test_success') {
          failures++;
          console.error(`[FAIL-${q.category.toUpperCase()}-RUN1] ${a.code || a.id} | ${q.title}: ${res1.status} — ${res1.detail}`);
        } else if (res2.status !== 'test_success') {
          failures++;
          console.error(`[FAIL-${q.category.toUpperCase()}-RUN2] ${a.code || a.id} | ${q.title}: ${res2.status} — ${res2.detail}`);
        } else if (q.category === 'dql' && (!res1.rows || res1.rows.length === 0)) {
          failures++;
          console.error(`[EMPTY-DQL] ${a.code || a.id} | ${q.title}`);
        }
      }
    } finally {
      rt.dispose();
    }
  }

  console.log(`Positive checks: ${totalChecked} questions | ${failures} failures`);

  // Negative regression tests proving strict graders catch real student mistakes
  const qlcuahang = ASSIGNMENTS.find((a) => a.id === 'basics-qlcuahang');
  const qlresort = ASSIGNMENTS.find((a) => a.id === 'shared-de-01');
  const negTests = [
    {
      name: 'DDL missing FK in QLCUAHANG Q1',
      a: qlcuahang,
      q: qlcuahang.questions.find((q) => q.id === 'b01-q1'),
      sql: `
        CREATE TABLE NHACUNGCAP (MaNCC CHAR(5) PRIMARY KEY, TenNCC VARCHAR(50), QuocGia VARCHAR(30), Email VARCHAR(50));
        CREATE TABLE SANPHAM (MaSP CHAR(5) PRIMARY KEY, TenSP VARCHAR(50), LoaiSP VARCHAR(30), DonViTinh VARCHAR(20), GiaBan MONEY, MaNCC CHAR(5));
        CREATE TABLE KHACHHANG (MaKH CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), SoDT VARCHAR(15), NgaySinh SMALLDATETIME, NgayDK SMALLDATETIME, HangTV VARCHAR(20));
        CREATE TABLE DONHANG (MaDH CHAR(5) PRIMARY KEY, MaKH CHAR(5) REFERENCES KHACHHANG(MaKH), NgayDat SMALLDATETIME, TongTien MONEY, TrangThai VARCHAR(20));
        CREATE TABLE CT_DONHANG (MaDH CHAR(5) REFERENCES DONHANG(MaDH), MaSP CHAR(5) REFERENCES SANPHAM(MaSP), SoLuong INT, PRIMARY KEY (MaDH, MaSP));
      `,
    },
    {
      name: 'CHECK classic AND instead of OR bug in QLRESORT Q2',
      a: qlresort,
      q: qlresort.questions.find((q) => q.id === 'sh01-q2'),
      sql: `ALTER TABLE PHONG ADD CONSTRAINT CK_BAD CHECK (LoaiPhong = 'Deluxe' AND GiaPhong > 500000);`,
    },
    {
      name: 'CHECK wrong boundary >= instead of > in QLRESORT Q2',
      a: qlresort,
      q: qlresort.questions.find((q) => q.id === 'sh01-q2'),
      sql: `ALTER TABLE PHONG ADD CONSTRAINT CK_BAD2 CHECK (LoaiPhong <> 'Deluxe' OR GiaPhong >= 500000);`,
    },
    {
      name: 'TRIGGER missing ROLLBACK in QLRESORT Q4',
      a: qlresort,
      q: qlresort.questions.find((q) => q.id === 'sh01-q4'),
      sql: `
        CREATE TRIGGER TRG_BAD ON CTDICHVU FOR INSERT, UPDATE AS
        BEGIN
          IF EXISTS (SELECT * FROM inserted i JOIN DATPHONG d ON i.MaDatPhong = d.MaDatPhong WHERE i.NgaySuDung < d.NgayCheckIn OR i.NgaySuDung > d.NgayCheckOut)
            RAISERROR('Sai ngay', 16, 1);
        END;
      `,
    },
    {
      name: 'TRIGGER wrong table ON DATPHONG in QLRESORT Q4',
      a: qlresort,
      q: qlresort.questions.find((q) => q.id === 'sh01-q4'),
      sql: `
        CREATE TRIGGER TRG_BAD2 ON DATPHONG FOR INSERT, UPDATE AS
        BEGIN
          IF EXISTS (SELECT * FROM inserted i JOIN CTDICHVU c ON i.MaDatPhong = c.MaDatPhong WHERE c.NgaySuDung < i.NgayCheckIn OR c.NgaySuDung > i.NgayCheckOut)
          BEGIN
            RAISERROR('Sai ngay', 16, 1);
            ROLLBACK TRANSACTION;
          END
        END;
      `,
    },
  ];

  let negCaught = 0;
  for (const nt of negTests) {
    const rt = new AssignmentRuntime(SQL);
    try {
      const res = rt.runCode(nt.a, nt.q, nt.sql, false);
      if (res.status === 'test_fail') {
        negCaught++;
        console.log(`[CAUGHT] ${nt.name} -> ${res.detail}`);
      } else {
        failures++;
        console.error(`[MISSED] ${nt.name} -> got ${res.status}: ${res.detail}`);
      }
    } finally {
      rt.dispose();
    }
  }

  // Idempotency test: jump straight to Q2 ALTER TABLE ADD without running Q1 CREATE TABLE first
  const freshRt = new AssignmentRuntime(SQL);
  try {
    const q2 = qlcuahang.questions.find((q) => q.id === 'b01-q2');
    const r1 = freshRt.runCode(qlcuahang, q2, q2.referenceSql, false);
    const r2 = freshRt.runCode(qlcuahang, q2, q2.referenceSql, false);
    if (r1.status === 'test_success' && r2.status === 'test_success') {
      console.log('[PASS] Fresh runtime ALTER TABLE ADD (Q2) idempotent 2x');
    } else {
      failures++;
      console.error(`[FAIL] Fresh runtime Q2: run1=${r1.status} (${r1.detail}), run2=${r2.status} (${r2.detail})`);
    }
  } finally {
    freshRt.dispose();
  }

  // TOP ... WITH TIES regression tests on QLCUAHANG
  const topWithTiesTests = [
    {
      name: 'TOP (1) WITH TIES parenthesized',
      sql: 'SELECT TOP (1) WITH TIES MaSP, TenSP, GiaBan FROM SANPHAM ORDER BY GiaBan DESC',
    },
    {
      name: 'TOP 1 WITH TIES ORDER BY select alias',
      sql: 'SELECT TOP 1 WITH TIES MaKH, COUNT(*) AS SoDon FROM DONHANG GROUP BY MaKH ORDER BY SoDon DESC',
    },
    {
      name: 'TOP 1 WITH TIES ORDER BY column position',
      sql: 'SELECT TOP 1 WITH TIES MaKH, COUNT(*) AS SoDon FROM DONHANG GROUP BY MaKH ORDER BY 2 DESC',
    },
    {
      name: 'TOP 1 WITH TIES inside IN (...) subquery',
      sql: 'SELECT MaSP, TenSP FROM SANPHAM WHERE MaSP IN (SELECT TOP 1 WITH TIES MaSP FROM CT_DONHANG GROUP BY MaSP ORDER BY SUM(SoLuong) DESC)',
    },
    {
      name: 'DISTINCT TOP 2 WITH TIES',
      sql: 'SELECT DISTINCT TOP 2 WITH TIES LoaiSP FROM SANPHAM ORDER BY LoaiSP ASC',
    },
  ];
  const topRt = new AssignmentRuntime(SQL);
  let topPassed = 0;
  try {
    for (const tt of topWithTiesTests) {
      const dummyQ = { id: 'tmp-top', index: 99, title: tt.name, prompt: '', points: 1, category: 'dql', referenceSql: '' };
      const res = topRt.runCode(qlcuahang, dummyQ, tt.sql, false);
      const hasRowRank = (res.columns ?? []).includes('__rowrank');
      if (
        (res.status === 'exec_success' || res.status === 'test_success') &&
        Array.isArray(res.rows) &&
        res.rows.length > 0 &&
        !hasRowRank
      ) {
        topPassed++;
        console.log(`[PASS-TOP] ${tt.name} -> ${res.rows.length} row(s), cols=${res.columns.join(',')}`);
      } else {
        failures++;
        console.error(`[FAIL-TOP] ${tt.name} -> ${res.status}: ${res.detail} (cols=${(res.columns ?? []).join(',')})`);
      }
    }
  } finally {
    topRt.dispose();
  }
  console.log(`TOP WITH TIES checks: ${topPassed}/${topWithTiesTests.length} passed`);

  // CTE ban regression test
  const cteRt = new AssignmentRuntime(SQL);
  try {
    const dummyQ = { id: 'tmp-cte', index: 98, title: 'CTE ban check', prompt: '', points: 1, category: 'dql', referenceSql: '' };
    const cteRes = cteRt.runCode(qlcuahang, dummyQ, 'WITH T AS (SELECT MaSP FROM SANPHAM) SELECT * FROM T', false);
    if (cteRes.status === 'exec_error') {
      console.log(`[PASS-CTE-BAN] Blocked CTE -> ${cteRes.message}`);
    } else {
      failures++;
      console.error(`[FAIL-CTE-BAN] Expected exec_error, got ${cteRes.status}`);
    }
  } finally {
    cteRt.dispose();
  }

  console.log(`Negative checks: ${negCaught}/${negTests.length} mistakes caught`);
  if (failures > 0) process.exitCode = 1;
} finally {
  await vite.close();
}
