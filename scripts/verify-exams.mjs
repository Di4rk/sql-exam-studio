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

  for (const a of ASSIGNMENTS) {
    const rt = new AssignmentRuntime(SQL);
    try {
      for (const q of a.questions) {
        totalChecked++;
        const res = rt.runCode(a, q, q.referenceSql, false);
        if (res.status !== 'test_success') {
          failures++;
          console.error(`[FAIL-${q.category.toUpperCase()}] ${a.code || a.id} | ${q.title}: ${res.status} — ${res.detail}`);
        } else if (q.category === 'dql' && (!res.rows || res.rows.length === 0)) {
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

  console.log(`Negative checks: ${negCaught}/${negTests.length} mistakes caught`);
  if (failures > 0) process.exitCode = 1;
} finally {
  await vite.close();
}
