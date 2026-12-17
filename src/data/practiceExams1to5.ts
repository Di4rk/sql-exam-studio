import type { Assignment, ClassItem } from './types';

export const PRACTICE_CLASS: ClassItem = {
  id: 'cls-sql-practice-10',
  name: 'Bộ 10 Đề Thi Thử Thực Hành SQL (75 phút)',
  semester: 'Luyện thi tổng hợp',
  instructor: 'Cộng đồng SQL Exam Studio',
  description: '10 đề thi mô phỏng 75 phút (6 quan hệ, 9 câu: DDL + 2 CHECK + TRIGGER + 5 SQL)',
};

export const PRACTICE_EXAMS_1_TO_5: Assignment[] = [
  // ĐỀ ÔN 01 - QLTHUVIEN
  {
    id: 'prac-de-01',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 01 - Quản lý Thư viện Đại học (QLTHUVIEN)',
    code: 'Đề Ôn 01',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLTHUVIEN',
    schemaLabel: 'QLTHUVIEN-On01',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Thư viện Đại học” (QLTHUVIEN) gồm các quan hệ sau:',
    tables: [
      {
        name: 'THELOAI',
        description: 'Tân từ: Lưu trữ thông tin Thể loại sách (Mã thể loại, Tên thể loại).',
        columns: [
          { name: 'MaTL', type: 'char(5)', pk: true },
          { name: 'TenTL', type: 'varchar(50)' },
        ],
      },
      {
        name: 'SACH',
        description: 'Tân từ: Lưu trữ thông tin Sách (Mã sách, Tên sách, Mã thể loại, Tác giả, Giá bìa, Số lượng tồn).',
        columns: [
          { name: 'MaSach', type: 'char(5)', pk: true },
          { name: 'TenSach', type: 'varchar(100)' },
          { name: 'MaTL', type: 'char(5)', fk: 'THELOAI(MaTL)' },
          { name: 'TacGia', type: 'varchar(50)' },
          { name: 'GiaBia', type: 'money' },
          { name: 'SoLuongTon', type: 'int' },
        ],
      },
      {
        name: 'DOCGIA',
        description: 'Tân từ: Lưu trữ thông tin Độc giả (Mã độc giả, Họ tên, Khoa, Số ĐT, Email, Ngày lập thẻ).',
        columns: [
          { name: 'MaDG', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'Khoa', type: 'varchar(50)' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'Email', type: 'varchar(50)' },
          { name: 'NgayLapThe', type: 'smalldatetime' },
        ],
      },
      {
        name: 'PHIEUMUON',
        description: 'Tân từ: Lưu trữ thông tin Phiếu mượn (Mã PM, Mã ĐG, Ngày mượn, Hạn trả, Ngày trả thực tế, Trạng thái).',
        columns: [
          { name: 'MaPM', type: 'char(5)', pk: true },
          { name: 'MaDG', type: 'char(5)', fk: 'DOCGIA(MaDG)' },
          { name: 'NgayMuon', type: 'smalldatetime' },
          { name: 'HanTra', type: 'smalldatetime' },
          { name: 'NgayTraThucTe', type: 'smalldatetime' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'CT_MUON',
        description: 'Tân từ: Lưu trữ chi tiết sách mượn theo từng phiếu (Mã PM, Mã sách, Số lượng mượn).',
        columns: [
          { name: 'MaPM', type: 'char(5)', pk: true, fk: 'PHIEUMUON(MaPM)' },
          { name: 'MaSach', type: 'char(5)', pk: true, fk: 'SACH(MaSach)' },
          { name: 'SoLuong', type: 'int' },
        ],
      },
      {
        name: 'PHIEUPHAT',
        description: 'Tân từ: Lưu trữ thông tin Phiếu phạt trễ hạn/hư hỏng (Mã PP, Mã PM, Số tiền phạt, Lý do, Ngày lập).',
        columns: [
          { name: 'MaPP', type: 'char(5)', pk: true },
          { name: 'MaPM', type: 'char(5)', fk: 'PHIEUMUON(MaPM)' },
          { name: 'SoTienPhat', type: 'money' },
          { name: 'LyDo', type: 'varchar(100)' },
          { name: 'NgayLap', type: 'smalldatetime' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE THELOAI (MaTL TEXT PRIMARY KEY, TenTL TEXT);
      CREATE TABLE SACH (MaSach TEXT PRIMARY KEY, TenSach TEXT, MaTL TEXT REFERENCES THELOAI(MaTL), TacGia TEXT, GiaBia REAL, SoLuongTon INTEGER);
      CREATE TABLE DOCGIA (MaDG TEXT PRIMARY KEY, HoTen TEXT, Khoa TEXT, SoDT TEXT, Email TEXT, NgayLapThe TEXT);
      CREATE TABLE PHIEUMUON (MaPM TEXT PRIMARY KEY, MaDG TEXT REFERENCES DOCGIA(MaDG), NgayMuon TEXT, HanTra TEXT, NgayTraThucTe TEXT, TrangThai TEXT);
      CREATE TABLE CT_MUON (MaPM TEXT REFERENCES PHIEUMUON(MaPM), MaSach TEXT REFERENCES SACH(MaSach), SoLuong INTEGER, PRIMARY KEY (MaPM, MaSach));
      CREATE TABLE PHIEUPHAT (MaPP TEXT PRIMARY KEY, MaPM TEXT REFERENCES PHIEUMUON(MaPM), SoTienPhat REAL, LyDo TEXT, NgayLap TEXT);
    `,
    seedSql: `
      INSERT INTO THELOAI VALUES
      ('TL001','CNTT'),('TL002','Toan tin'),('TL003','Kinh te'),('TL004','Giao trinh');

      INSERT INTO SACH VALUES
      ('S0001','Co so du lieu','TL001','Nguyen Van A',150000,12),
      ('S0002','Lap trinh C++','TL001','Tran Thi B',120000,8),
      ('S0003','Cau truc du lieu','TL001','Le Van C',135000,10),
      ('S0004','Xac suat thong ke','TL002','Pham Van D',90000,15),
      ('S0005','Nhap mon lap trinh','TL004','Hoang Thi E',65000,20);

      INSERT INTO DOCGIA VALUES
      ('DG001','Nguyen Minh Anh','HTTT','0901112223','anh@example.edu.vn','2023-09-01'),
      ('DG002','Tran Quoc Bao','KHMT','0912223334','bao@example.edu.vn','2023-09-05'),
      ('DG003','Le Thu Cuc','CNPM','0923334445','cuc@example.edu.vn','2024-01-10'),
      ('DG004','Pham Hoang Duy','MMT','0934445556','duy@example.edu.vn','2024-02-15');

      INSERT INTO PHIEUMUON VALUES
      ('PM001','DG001','2024-10-05','2024-10-19','2024-10-18','Da tra'),
      ('PM002','DG002','2024-11-10','2024-11-24','2024-11-26','Da tra'),
      ('PM003','DG001','2025-01-15','2025-01-29','2025-01-28','Da tra'),
      ('PM004','DG002','2025-02-10','2025-02-24','2025-02-25','Da tra'),
      ('PM005','DG003','2025-03-05','2025-03-19','2025-03-22','Da tra'),
      ('PM006','DG001','2025-04-12','2025-04-26','2025-04-25','Da tra'),
      ('PM007','DG003','2025-05-01','2025-05-15','2025-05-14','Da tra'),
      ('PM008','DG004','2025-06-10','2025-06-24',NULL,'Dang muon');

      INSERT INTO CT_MUON VALUES
      ('PM001','S0001',1),('PM001','S0003',1),
      ('PM002','S0001',1),('PM002','S0004',1),
      ('PM003','S0001',2),('PM003','S0003',1),
      ('PM004','S0001',1),('PM004','S0002',1),('PM004','S0003',1),
      ('PM005','S0001',1),('PM005','S0003',1),
      ('PM006','S0001',1),('PM006','S0005',1),
      ('PM007','S0003',1),('PM007','S0004',1),
      ('PM008','S0004',1);

      INSERT INTO PHIEUPHAT VALUES
      ('PP001','PM002',20000,'Tre han 2 ngay','2024-11-26'),
      ('PP002','PM003',10000,'Nhan trang sach','2025-01-28'),
      ('PP003','PM004',15000,'Tre han 1 ngay','2025-02-25'),
      ('PP004','PM005',30000,'Tre han 3 ngay','2025-03-22');
    `,
    questions: [
      {
        id: 'p01-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLTHUVIEN',
        prompt: 'Tạo cơ sở dữ liệu tên “QLTHUVIEN” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['THELOAI', 'SACH', 'DOCGIA', 'PHIEUMUON', 'CT_MUON', 'PHIEUPHAT'],
        referenceSql: `CREATE TABLE THELOAI (
  MaTL CHAR(5) PRIMARY KEY,
  TenTL VARCHAR(50)
);
CREATE TABLE SACH (
  MaSach CHAR(5) PRIMARY KEY,
  TenSach VARCHAR(100),
  MaTL CHAR(5) REFERENCES THELOAI(MaTL),
  TacGia VARCHAR(50),
  GiaBia MONEY,
  SoLuongTon INT
);
CREATE TABLE DOCGIA (
  MaDG CHAR(5) PRIMARY KEY,
  HoTen VARCHAR(50),
  Khoa VARCHAR(50),
  SoDT VARCHAR(15),
  Email VARCHAR(50),
  NgayLapThe SMALLDATETIME
);
CREATE TABLE PHIEUMUON (
  MaPM CHAR(5) PRIMARY KEY,
  MaDG CHAR(5) REFERENCES DOCGIA(MaDG),
  NgayMuon SMALLDATETIME,
  HanTra SMALLDATETIME,
  NgayTraThucTe SMALLDATETIME,
  TrangThai VARCHAR(20)
);
CREATE TABLE CT_MUON (
  MaPM CHAR(5) REFERENCES PHIEUMUON(MaPM),
  MaSach CHAR(5) REFERENCES SACH(MaSach),
  SoLuong INT,
  PRIMARY KEY (MaPM, MaSach)
);
CREATE TABLE PHIEUPHAT (
  MaPP CHAR(5) PRIMARY KEY,
  MaPM CHAR(5) REFERENCES PHIEUMUON(MaPM),
  SoTienPhat MONEY,
  LyDo VARCHAR(100),
  NgayLap SMALLDATETIME
);`,
      },
      {
        id: 'p01-q21',
        index: 2,
        title: '2.1. Ràng buộc giá bìa sách Giáo trình',
        prompt: 'Đối với sách thuộc thể loại có mã “TL004” (Giáo trình), giá bìa phải lớn hơn hoặc bằng 30.000 đồng.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'SACH', 'GiaBia'],
        referenceSql: `ALTER TABLE SACH ADD CONSTRAINT CK_SACH_GIABIA CHECK (MaTL <> 'TL004' OR GiaBia >= 30000);`,
      },
      {
        id: 'p01-q22',
        index: 3,
        title: '2.2. Ràng buộc Email độc giả',
        prompt: 'Email của độc giả phải chứa ký tự ‘@’ và không được để trống.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'DOCGIA', 'Email', '@'],
        referenceSql: `ALTER TABLE DOCGIA ADD CONSTRAINT CK_DG_EMAIL CHECK (Email IS NOT NULL AND Email LIKE '%@%');`,
      },
      {
        id: 'p01-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra hạn trả phiếu mượn',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật dữ liệu bảng PHIEUMUON. Nếu hạn trả (HanTra) nhỏ hơn ngày mượn (NgayMuon), thì trigger phải báo lỗi và hủy thao tác.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'PHIEUMUON', 'HanTra', 'NgayMuon'],
        referenceSql: `CREATE TRIGGER TRG_PM_HANTRA
ON PHIEUMUON
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (SELECT * FROM inserted WHERE HanTra < NgayMuon)
  BEGIN
    RAISERROR('HanTra phai >= NgayMuon!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p01-q31',
        index: 5,
        title: '3.1. Sách CNTT giá bìa > 100.000 được mượn quý I/2025',
        prompt: 'Liệt kê các sách (MaSach, TenSach) thuộc thể loại “CNTT” có giá bìa lớn hơn 100.000 đồng đã được mượn trong quý I năm 2025.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT S.MaSach, S.TenSach
FROM SACH S
JOIN THELOAI TL ON S.MaTL = TL.MaTL
JOIN CT_MUON CT ON S.MaSach = CT.MaSach
JOIN PHIEUMUON PM ON CT.MaPM = PM.MaPM
WHERE TL.TenTL = 'CNTT'
  AND S.GiaBia > 100000
  AND YEAR(PM.NgayMuon) = 2025
  AND DATEPART(QUARTER, PM.NgayMuon) = 1;`,
      },
      {
        id: 'p01-q32',
        index: 6,
        title: '3.2. Số lượt mượn đã trả theo từng thể loại 2024-2025',
        prompt: 'Trong khoảng thời gian từ năm 2024 đến năm 2025, thống kê số lượt phiếu mượn có trạng thái “Đã trả” của từng thể loại. Thông tin hiển thị: MaTL, TenTL, SoLuotMuon. Sắp xếp giảm dần theo SoLuotMuon.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT TL.MaTL, TL.TenTL, COUNT(DISTINCT PM.MaPM) AS SoLuotMuon
FROM THELOAI TL
LEFT JOIN SACH S ON TL.MaTL = S.MaTL
LEFT JOIN CT_MUON CT ON S.MaSach = CT.MaSach
LEFT JOIN PHIEUMUON PM ON CT.MaPM = PM.MaPM
  AND PM.TrangThai = 'Da tra'
  AND YEAR(PM.NgayMuon) BETWEEN 2024 AND 2025
GROUP BY TL.MaTL, TL.TenTL
ORDER BY SoLuotMuon DESC;`,
      },
      {
        id: 'p01-q33',
        index: 7,
        title: '3.3. Phiếu mượn năm 2025 mượn Cơ sở dữ liệu nhưng không mượn C++',
        prompt: 'Trong năm 2025, tìm các phiếu mượn (MaPM) có mượn sách tên “Co so du lieu” nhưng không mượn sách tên “Lap trinh C++”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT PM.MaPM
FROM PHIEUMUON PM
JOIN CT_MUON CT ON PM.MaPM = CT.MaPM
JOIN SACH S ON CT.MaSach = S.MaSach
WHERE YEAR(PM.NgayMuon) = 2025 AND S.TenSach = 'Co so du lieu'
EXCEPT
SELECT PM.MaPM
FROM PHIEUMUON PM
JOIN CT_MUON CT ON PM.MaPM = CT.MaPM
JOIN SACH S ON CT.MaSach = S.MaSach
WHERE YEAR(PM.NgayMuon) = 2025 AND S.TenSach = 'Lap trinh C++';`,
      },
      {
        id: 'p01-q34',
        index: 8,
        title: '3.4. Sách mượn nhiều nhất 2025 trong phiếu có tổng tiền phạt thấp nhất',
        prompt: 'Trong các sách có tổng số lượng được mượn nhiều nhất năm 2025, tìm sách xuất hiện trong phiếu mượn có tổng tiền phạt thấp nhất (chỉ xét các phiếu có phát sinh phạt). Thông tin hiển thị: MaSach, TenSach, MaPM, TongPhat.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH SachMax2025 AS (
  SELECT TOP 1 WITH TIES S.MaSach, S.TenSach
  FROM SACH S
  JOIN CT_MUON CT ON S.MaSach = CT.MaSach
  JOIN PHIEUMUON PM ON CT.MaPM = PM.MaPM
  WHERE YEAR(PM.NgayMuon) = 2025
  GROUP BY S.MaSach, S.TenSach
  ORDER BY SUM(CT.SoLuong) DESC
),
PM_Phat AS (
  SELECT MaPM, SUM(SoTienPhat) AS TongPhat
  FROM PHIEUPHAT
  GROUP BY MaPM
)
SELECT TOP 1 WITH TIES SM.MaSach, SM.TenSach, PM.MaPM, PP.TongPhat
FROM SachMax2025 SM
JOIN CT_MUON CT ON SM.MaSach = CT.MaSach
JOIN PHIEUMUON PM ON CT.MaPM = PM.MaPM
JOIN PM_Phat PP ON PM.MaPM = PP.MaPM
WHERE YEAR(PM.NgayMuon) = 2025
ORDER BY PP.TongPhat ASC;`,
      },
      {
        id: 'p01-q35',
        index: 9,
        title: '3.5. Sách được mượn bởi cả 3 độc giả mượn nhiều nhất',
        prompt: 'Liệt kê các sách (MaSach, TenSach) không bao gồm sách tên “Nhap mon lap trinh”, được mượn bởi cả 3 độc giả có tổng số phiếu mượn nhiều nhất.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH Top3DG AS (
  SELECT TOP 3 MaDG
  FROM PHIEUMUON
  GROUP BY MaDG
  ORDER BY COUNT(MaPM) DESC
)
SELECT S.MaSach, S.TenSach
FROM SACH S
WHERE S.TenSach <> 'Nhap mon lap trinh'
  AND NOT EXISTS (
    SELECT *
    FROM Top3DG D
    WHERE NOT EXISTS (
      SELECT *
      FROM PHIEUMUON PM
      JOIN CT_MUON CT ON PM.MaPM = CT.MaPM
      WHERE PM.MaDG = D.MaDG AND CT.MaSach = S.MaSach
    )
  );`,
      },
    ],
  },

  // ĐỀ ÔN 02 - QLBENHVIEN
  {
    id: 'prac-de-02',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 02 - Quản lý Khám chữa bệnh (QLBENHVIEN)',
    code: 'Đề Ôn 02',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLBENHVIEN',
    schemaLabel: 'QLBENHVIEN-On02',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Khám chữa bệnh” (QLBENHVIEN) gồm các quan hệ sau:',
    tables: [
      {
        name: 'BACSI',
        description: 'Tân từ: Lưu trữ thông tin Bác sĩ (Mã BS, Họ tên, Chuyên khoa, Số ĐT).',
        columns: [
          { name: 'MaBS', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'ChuyenKhoa', type: 'varchar(50)' },
          { name: 'SoDT', type: 'varchar(15)' },
        ],
      },
      {
        name: 'BENHNHAN',
        description: 'Tân từ: Lưu trữ thông tin Bệnh nhân (Mã BN, Họ tên, Ngày sinh, Giới tính, Số ĐT, BHYT).',
        columns: [
          { name: 'MaBN', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'NgaySinh', type: 'smalldatetime' },
          { name: 'GioiTinh', type: 'varchar(10)' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'BHYT', type: 'varchar(20)' },
        ],
      },
      {
        name: 'THUOC',
        description: 'Tân từ: Lưu trữ thông tin Thuốc (Mã thuốc, Tên thuốc, Đơn vị tính, Đơn giá).',
        columns: [
          { name: 'MaThuoc', type: 'char(5)', pk: true },
          { name: 'TenThuoc', type: 'varchar(50)' },
          { name: 'DonViTinh', type: 'varchar(20)' },
          { name: 'DonGia', type: 'money' },
        ],
      },
      {
        name: 'PHIEUKHAM',
        description: 'Tân từ: Lưu trữ Phiếu khám (Mã PK, Mã BN, Mã BS, Ngày khám, Chẩn đoán, Trạng thái).',
        columns: [
          { name: 'MaPK', type: 'char(5)', pk: true },
          { name: 'MaBN', type: 'char(5)', fk: 'BENHNHAN(MaBN)' },
          { name: 'MaBS', type: 'char(5)', fk: 'BACSI(MaBS)' },
          { name: 'NgayKham', type: 'smalldatetime' },
          { name: 'ChanDoan', type: 'varchar(100)' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'DONTHUOC',
        description: 'Tân từ: Chi tiết đơn thuốc theo phiếu khám (Mã PK, Mã thuốc, Số lượng, Thành tiền).',
        columns: [
          { name: 'MaPK', type: 'char(5)', pk: true, fk: 'PHIEUKHAM(MaPK)' },
          { name: 'MaThuoc', type: 'char(5)', pk: true, fk: 'THUOC(MaThuoc)' },
          { name: 'SoLuong', type: 'int' },
          { name: 'ThanhTien', type: 'money' },
        ],
      },
      {
        name: 'THANHTOAN',
        description: 'Tân từ: Thanh toán viện phí (Mã TT, Mã PK, Số tiền, Hình thức, Ngày thanh toán).',
        columns: [
          { name: 'MaTT', type: 'char(5)', pk: true },
          { name: 'MaPK', type: 'char(5)', fk: 'PHIEUKHAM(MaPK)' },
          { name: 'SoTien', type: 'money' },
          { name: 'HinhThuc', type: 'varchar(20)' },
          { name: 'NgayTT', type: 'smalldatetime' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE BACSI (MaBS TEXT PRIMARY KEY, HoTen TEXT, ChuyenKhoa TEXT, SoDT TEXT);
      CREATE TABLE BENHNHAN (MaBN TEXT PRIMARY KEY, HoTen TEXT, NgaySinh TEXT, GioiTinh TEXT, SoDT TEXT, BHYT TEXT);
      CREATE TABLE THUOC (MaThuoc TEXT PRIMARY KEY, TenThuoc TEXT, DonViTinh TEXT, DonGia REAL);
      CREATE TABLE PHIEUKHAM (MaPK TEXT PRIMARY KEY, MaBN TEXT REFERENCES BENHNHAN(MaBN), MaBS TEXT REFERENCES BACSI(MaBS), NgayKham TEXT, ChanDoan TEXT, TrangThai TEXT);
      CREATE TABLE DONTHUOC (MaPK TEXT REFERENCES PHIEUKHAM(MaPK), MaThuoc TEXT REFERENCES THUOC(MaThuoc), SoLuong INTEGER, ThanhTien REAL, PRIMARY KEY (MaPK, MaThuoc));
      CREATE TABLE THANHTOAN (MaTT TEXT PRIMARY KEY, MaPK TEXT REFERENCES PHIEUKHAM(MaPK), SoTien REAL, HinhThuc TEXT, NgayTT TEXT);
    `,
    seedSql: `
      INSERT INTO BACSI VALUES
      ('BS001','BS Tran Minh Tam','Noi tong quat','0901122334'),
      ('BS002','BS Le Thu Ha','Tim mach','0902233445'),
      ('BS003','BS Nguyen Van Hung','Nhi khoa','0903344556');

      INSERT INTO BENHNHAN VALUES
      ('BN001','Vo Hoang Nam','1988-04-12','Nam','0911111111','BH001'),
      ('BN002','Pham Thi Mai','1992-08-20','Nu','0922222222','BH002'),
      ('BN003','Nguyen Duc Thinh','1975-11-05','Nam','0933333333','BH003'),
      ('BN004','Tran Ngoc Linh','2001-02-14','Nu','0944444444',NULL);

      INSERT INTO THUOC VALUES
      ('TH001','Paracetamol','Vien',5000),
      ('TH002','Amoxicillin','Hop',65000),
      ('TH003','Vitamin C','Vi',30000),
      ('TH004','Omeprazol','Hop',120000),
      ('TH005','Siro ho','Chai',85000);

      INSERT INTO PHIEUKHAM VALUES
      ('PK001','BN001','BS001','2024-11-10','Cam cum','Hoan tat'),
      ('PK002','BN002','BS002','2024-12-15','Tang huyet ap','Hoan tat'),
      ('PK003','BN001','BS002','2025-01-12','Roi loan nhip tim','Hoan tat'),
      ('PK004','BN002','BS001','2025-02-18','Sot sieu vi','Hoan tat'),
      ('PK005','BN003','BS002','2025-03-05','Dau da day','Hoan tat'),
      ('PK006','BN003','BS001','2025-04-10','Viem hong','Hoan tat'),
      ('PK007','BN004','BS003','2025-05-20','Ho keo dai','Hoan tat');

      INSERT INTO DONTHUOC VALUES
      ('PK001','TH001',10,50000),('PK001','TH003',2,60000),
      ('PK002','TH003',1,30000),('PK002','TH004',1,120000),
      ('PK003','TH001',10,50000),('PK003','TH002',2,130000),('PK003','TH003',1,30000),
      ('PK004','TH001',20,100000),('PK004','TH003',1,30000),
      ('PK005','TH001',10,50000),('PK005','TH002',1,65000),('PK005','TH004',1,120000),
      ('PK006','TH002',2,130000),('PK006','TH005',1,85000),
      ('PK007','TH005',2,170000);

      INSERT INTO THANHTOAN VALUES
      ('TT001','PK001',210000,'Tien mat','2024-11-10'),
      ('TT002','PK002',350000,'Chuyen khoan','2024-12-15'),
      ('TT003','PK003',410000,'Chuyen khoan','2025-01-12'),
      ('TT004','PK004',230000,'Tien mat','2025-02-18'),
      ('TT005','PK005',435000,'Chuyen khoan','2025-03-05'),
      ('TT006','PK006',315000,'Tien mat','2025-04-10'),
      ('TT007','PK007',270000,'Chuyen khoan','2025-05-20');
    `,
    questions: [
      {
        id: 'p02-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLBENHVIEN',
        prompt: 'Tạo cơ sở dữ liệu tên “QLBENHVIEN” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['BACSI', 'BENHNHAN', 'THUOC', 'PHIEUKHAM', 'DONTHUOC', 'THANHTOAN'],
        referenceSql: `CREATE TABLE BACSI (MaBS CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), ChuyenKhoa VARCHAR(50), SoDT VARCHAR(15));
CREATE TABLE BENHNHAN (MaBN CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), NgaySinh SMALLDATETIME, GioiTinh VARCHAR(10), SoDT VARCHAR(15), BHYT VARCHAR(20));
CREATE TABLE THUOC (MaThuoc CHAR(5) PRIMARY KEY, TenThuoc VARCHAR(50), DonViTinh VARCHAR(20), DonGia MONEY);
CREATE TABLE PHIEUKHAM (MaPK CHAR(5) PRIMARY KEY, MaBN CHAR(5) REFERENCES BENHNHAN(MaBN), MaBS CHAR(5) REFERENCES BACSI(MaBS), NgayKham SMALLDATETIME, ChanDoan VARCHAR(100), TrangThai VARCHAR(20));
CREATE TABLE DONTHUOC (MaPK CHAR(5) REFERENCES PHIEUKHAM(MaPK), MaThuoc CHAR(5) REFERENCES THUOC(MaThuoc), SoLuong INT, ThanhTien MONEY, PRIMARY KEY (MaPK, MaThuoc));
CREATE TABLE THANHTOAN (MaTT CHAR(5) PRIMARY KEY, MaPK CHAR(5) REFERENCES PHIEUKHAM(MaPK), SoTien MONEY, HinhThuc VARCHAR(20), NgayTT SMALLDATETIME);`,
      },
      {
        id: 'p02-q21',
        index: 2,
        title: '2.1. Ràng buộc đơn vị tính thuốc',
        prompt: 'Đơn vị tính của thuốc chỉ có thể thuộc tập (“Vien”, “Vi”, “Hop”, “Chai”).',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'THUOC', 'DonViTinh', 'IN'],
        referenceSql: `ALTER TABLE THUOC ADD CONSTRAINT CK_THUOC_DVT CHECK (DonViTinh IN ('Vien', 'Vi', 'Hop', 'Chai'));`,
      },
      {
        id: 'p02-q22',
        index: 3,
        title: '2.2. Ràng buộc số điện thoại bệnh nhân',
        prompt: 'Số điện thoại của bệnh nhân phải bắt đầu bằng chữ số “0”.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'BENHNHAN', 'SoDT'],
        referenceSql: `ALTER TABLE BENHNHAN ADD CONSTRAINT CK_BN_SODT CHECK (SoDT LIKE '0%');`,
      },
      {
        id: 'p02-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra ngày thanh toán >= ngày khám',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng THANHTOAN. Nếu ngày thanh toán (NgayTT) nhỏ hơn ngày khám (NgayKham) của phiếu khám tương ứng, báo lỗi và hủy giao dịch.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'THANHTOAN', 'NgayTT', 'NgayKham'],
        referenceSql: `CREATE TRIGGER TRG_TT_NGAY
ON THANHTOAN
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT * FROM inserted i
    JOIN PHIEUKHAM p ON i.MaPK = p.MaPK
    WHERE i.NgayTT < p.NgayKham
  )
  BEGIN
    RAISERROR('NgayTT phai >= NgayKham!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p02-q31',
        index: 5,
        title: '3.1. Thuốc kê trong quý I/2025 bởi bác sĩ khoa Tim mạch',
        prompt: 'Liệt kê các thuốc (MaThuoc, TenThuoc) được kê trong quý I năm 2025 cho các phiếu khám có trạng thái “Hoàn tất” do bác sĩ chuyên khoa “Tim mạch” khám.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT T.MaThuoc, T.TenThuoc
FROM THUOC T
JOIN DONTHUOC DT ON T.MaThuoc = DT.MaThuoc
JOIN PHIEUKHAM PK ON DT.MaPK = PK.MaPK
JOIN BACSI BS ON PK.MaBS = BS.MaBS
WHERE YEAR(PK.NgayKham) = 2025
  AND DATEPART(QUARTER, PK.NgayKham) = 1
  AND PK.TrangThai = 'Hoan tat'
  AND BS.ChuyenKhoa = 'Tim mach';`,
      },
      {
        id: 'p02-q32',
        index: 6,
        title: '3.2. Số lượt khám hoàn tất của từng bác sĩ 2024-2025',
        prompt: 'Thống kê số lượt khám có trạng thái “Hoàn tất” của mỗi bác sĩ trong giai đoạn 2024-2025. Thông tin hiển thị: MaBS, HoTen, SoLuotKham. Sắp xếp giảm dần theo SoLuotKham.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT BS.MaBS, BS.HoTen, COUNT(PK.MaPK) AS SoLuotKham
FROM BACSI BS
LEFT JOIN PHIEUKHAM PK ON BS.MaBS = PK.MaBS
  AND PK.TrangThai = 'Hoan tat'
  AND YEAR(PK.NgayKham) BETWEEN 2024 AND 2025
GROUP BY BS.MaBS, BS.HoTen
ORDER BY SoLuotKham DESC;`,
      },
      {
        id: 'p02-q33',
        index: 7,
        title: '3.3. Phiếu khám dùng Paracetamol nhưng không dùng Amoxicillin năm 2025',
        prompt: 'Trong năm 2025, tìm các phiếu khám (MaPK) có kê thuốc “Paracetamol” nhưng không kê thuốc “Amoxicillin”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT PK.MaPK
FROM PHIEUKHAM PK
JOIN DONTHUOC DT ON PK.MaPK = DT.MaPK
JOIN THUOC T ON DT.MaThuoc = T.MaThuoc
WHERE YEAR(PK.NgayKham) = 2025 AND T.TenThuoc = 'Paracetamol'
EXCEPT
SELECT PK.MaPK
FROM PHIEUKHAM PK
JOIN DONTHUOC DT ON PK.MaPK = DT.MaPK
JOIN THUOC T ON DT.MaThuoc = T.MaThuoc
WHERE YEAR(PK.NgayKham) = 2025 AND T.TenThuoc = 'Amoxicillin';`,
      },
      {
        id: 'p02-q34',
        index: 8,
        title: '3.4. Thuốc kê nhiều nhất quý I/2025 trong đơn có tổng tiền thuốc cao nhất',
        prompt: 'Trong các thuốc có tổng số lượng kê nhiều nhất trong quý I năm 2025, tìm phiếu khám có tổng tiền thuốc cao nhất đã kê thuốc đó. Hiển thị: MaThuoc, TenThuoc, MaPK, TongTienThuoc.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH TopThuocQ1 AS (
  SELECT TOP 1 WITH TIES T.MaThuoc, T.TenThuoc
  FROM THUOC T
  JOIN DONTHUOC DT ON T.MaThuoc = DT.MaThuoc
  JOIN PHIEUKHAM PK ON DT.MaPK = PK.MaPK
  WHERE YEAR(PK.NgayKham) = 2025 AND DATEPART(QUARTER, PK.NgayKham) = 1
  GROUP BY T.MaThuoc, T.TenThuoc
  ORDER BY SUM(DT.SoLuong) DESC
),
PK_Tien AS (
  SELECT MaPK, SUM(ThanhTien) AS TongTienThuoc
  FROM DONTHUOC
  GROUP BY MaPK
)
SELECT TOP 1 WITH TIES TT.MaThuoc, TT.TenThuoc, PK.MaPK, P.TongTienThuoc
FROM TopThuocQ1 TT
JOIN DONTHUOC DT ON TT.MaThuoc = DT.MaThuoc
JOIN PHIEUKHAM PK ON DT.MaPK = PK.MaPK
JOIN PK_Tien P ON PK.MaPK = P.MaPK
WHERE YEAR(PK.NgayKham) = 2025 AND DATEPART(QUARTER, PK.NgayKham) = 1
ORDER BY P.TongTienThuoc DESC;`,
      },
      {
        id: 'p02-q35',
        index: 9,
        title: '3.5. Thuốc được kê cho cả 3 bệnh nhân có tổng chi phí thuốc cao nhất',
        prompt: 'Liệt kê các thuốc (MaThuoc, TenThuoc) không bao gồm “Siro ho”, đã được kê cho cả 3 bệnh nhân có tổng tiền thuốc cao nhất.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH Top3BN AS (
  SELECT TOP 3 PK.MaBN
  FROM PHIEUKHAM PK
  JOIN DONTHUOC DT ON PK.MaPK = DT.MaPK
  GROUP BY PK.MaBN
  ORDER BY SUM(DT.ThanhTien) DESC
)
SELECT T.MaThuoc, T.TenThuoc
FROM THUOC T
WHERE T.TenThuoc <> 'Siro ho'
  AND NOT EXISTS (
    SELECT * FROM Top3BN B
    WHERE NOT EXISTS (
      SELECT * FROM PHIEUKHAM PK
      JOIN DONTHUOC DT ON PK.MaPK = DT.MaPK
      WHERE PK.MaBN = B.MaBN AND DT.MaThuoc = T.MaThuoc
    )
  );`,
      },
    ],
  },

  // ĐỀ ÔN 03 - QLRAPPHIM
  {
    id: 'prac-de-03',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 03 - Quản lý Rạp chiếu phim (QLRAPPHIM)',
    code: 'Đề Ôn 03',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLRAPPHIM',
    schemaLabel: 'QLRAPPHIM-On03',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Rạp chiếu phim” (QLRAPPHIM) gồm các quan hệ sau:',
    tables: [
      {
        name: 'PHIM',
        description: 'Tân từ: Lưu trữ thông tin Phim (Mã phim, Tên phim, Thể loại, Thời lượng phút, Giới hạn tuổi).',
        columns: [
          { name: 'MaPhim', type: 'char(5)', pk: true },
          { name: 'TenPhim', type: 'varchar(100)' },
          { name: 'TheLoai', type: 'varchar(50)' },
          { name: 'ThoiLuong', type: 'int' },
          { name: 'GioiHanTuoi', type: 'int' },
        ],
      },
      {
        name: 'PHONGCHIEU',
        description: 'Tân từ: Lưu trữ thông tin Phòng chiếu (Mã phòng, Tên phòng, Loại phòng, Sức chứa).',
        columns: [
          { name: 'MaPhong', type: 'char(5)', pk: true },
          { name: 'TenPhong', type: 'varchar(50)' },
          { name: 'LoaiPhong', type: 'varchar(20)' },
          { name: 'SucChua', type: 'int' },
        ],
      },
      {
        name: 'SUATCHIEU',
        description: 'Tân từ: Lưu trữ Suất chiếu (Mã suất, Mã phim, Mã phòng, Ngày chiếu, Giờ bắt đầu, Giá vé gốc).',
        columns: [
          { name: 'MaSuat', type: 'char(5)', pk: true },
          { name: 'MaPhim', type: 'char(5)', fk: 'PHIM(MaPhim)' },
          { name: 'MaPhong', type: 'char(5)', fk: 'PHONGCHIEU(MaPhong)' },
          { name: 'NgayChieu', type: 'smalldatetime' },
          { name: 'GioBatDau', type: 'varchar(10)' },
          { name: 'GiaVeGoc', type: 'money' },
        ],
      },
      {
        name: 'KHACHHANG',
        description: 'Tân từ: Lưu trữ Khách hàng (Mã KH, Họ tên, Ngày sinh, Số ĐT, Hạng thẻ).',
        columns: [
          { name: 'MaKH', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'NgaySinh', type: 'smalldatetime' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'HangThe', type: 'varchar(20)' },
        ],
      },
      {
        name: 'VE',
        description: 'Tân từ: Lưu trữ Vé xem phim (Mã vé, Mã suất, Mã KH, Ghế ngồi, Ngày mua, Tổng tiền, Trạng thái).',
        columns: [
          { name: 'MaVe', type: 'char(5)', pk: true },
          { name: 'MaSuat', type: 'char(5)', fk: 'SUATCHIEU(MaSuat)' },
          { name: 'MaKH', type: 'char(5)', fk: 'KHACHHANG(MaKH)' },
          { name: 'GheNgoi', type: 'varchar(10)' },
          { name: 'NgayMua', type: 'smalldatetime' },
          { name: 'TongTien', type: 'money' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'COMBO_VE',
        description: 'Tân từ: Bắp nước kèm theo vé (Mã vé, Tên combo, Số lượng, Thành tiền).',
        columns: [
          { name: 'MaVe', type: 'char(5)', pk: true, fk: 'VE(MaVe)' },
          { name: 'TenCombo', type: 'varchar(50)', pk: true },
          { name: 'SoLuong', type: 'int' },
          { name: 'ThanhTien', type: 'money' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE PHIM (MaPhim TEXT PRIMARY KEY, TenPhim TEXT, TheLoai TEXT, ThoiLuong INTEGER, GioiHanTuoi INTEGER);
      CREATE TABLE PHONGCHIEU (MaPhong TEXT PRIMARY KEY, TenPhong TEXT, LoaiPhong TEXT, SucChua INTEGER);
      CREATE TABLE SUATCHIEU (MaSuat TEXT PRIMARY KEY, MaPhim TEXT REFERENCES PHIM(MaPhim), MaPhong TEXT REFERENCES PHONGCHIEU(MaPhong), NgayChieu TEXT, GioBatDau TEXT, GiaVeGoc REAL);
      CREATE TABLE KHACHHANG (MaKH TEXT PRIMARY KEY, HoTen TEXT, NgaySinh TEXT, SoDT TEXT, HangThe TEXT);
      CREATE TABLE VE (MaVe TEXT PRIMARY KEY, MaSuat TEXT REFERENCES SUATCHIEU(MaSuat), MaKH TEXT REFERENCES KHACHHANG(MaKH), GheNgoi TEXT, NgayMua TEXT, TongTien REAL, TrangThai TEXT);
      CREATE TABLE COMBO_VE (MaVe TEXT REFERENCES VE(MaVe), TenCombo TEXT, SoLuong INTEGER, ThanhTien REAL, PRIMARY KEY (MaVe, TenCombo));
    `,
    seedSql: `
      INSERT INTO PHIM VALUES
      ('P0001','Lat Mat 8','Hanh dong',125,13),
      ('P0002','Mai','Tam ly',131,18),
      ('P0003','Doraemon','Hoat hinh',105,0),
      ('P0004','Avengers','Hanh dong',150,13);

      INSERT INTO PHONGCHIEU VALUES
      ('PC001','Phong 1','2D',120),
      ('PC002','Phong IMAX','IMAX',200),
      ('PC003','Phong Gold','3D',80);

      INSERT INTO SUATCHIEU VALUES
      ('SC001','P0001','PC002','2025-02-10','19:30',140000),
      ('SC002','P0002','PC001','2025-02-14','20:00',90000),
      ('SC003','P003','PC001','2025-03-01','10:00',80000),
      ('SC004','P0004','PC002','2025-04-05','18:00',150000),
      ('SC005','P0001','PC001','2025-05-12','21:00',95000);

      INSERT INTO KHACHHANG VALUES
      ('KH001','Le Quang Huy','2002-01-15','0901111222','VIP'),
      ('KH002','Tran My Linh','2000-06-22','0902222333','Gold'),
      ('KH003','Pham Gia Khang','1998-11-30','0903333444','VIP'),
      ('KH004','Nguyen Bao Ngoc','2004-09-09','0904444555','Standard');

      INSERT INTO VE VALUES
      ('V0001','SC001','KH001','A01','2025-02-09',220000,'Da thanh toan'),
      ('V0002','SC001','KH002','A02','2025-02-09',260000,'Da thanh toan'),
      ('V0003','SC001','KH003','A03','2025-02-10',140000,'Da thanh toan'),
      ('V0004','SC002','KH001','B05','2025-02-13',170000,'Da thanh toan'),
      ('V0005','SC003','KH002','C04','2025-02-28',160000,'Da thanh toan'),
      ('V0006','SC004','KH001','D01','2025-04-04',230000,'Da thanh toan'),
      ('V0007','SC004','KH003','D02','2025-04-05',270000,'Da thanh toan'),
      ('V0008','SC005','KH004','E01','2025-05-12',95000,'Da huy');

      INSERT INTO COMBO_VE VALUES
      ('V0001','Combo Bap Nuoc',1,80000),
      ('V0002','Combo Couple',1,120000),
      ('V0004','Combo Bap Nuoc',1,80000),
      ('V0005','Combo Bap Nuoc',1,80000),
      ('V0006','Combo Bap Nuoc',1,80000),
      ('V0007','Combo Couple',1,120000);
    `,
    questions: [
      {
        id: 'p03-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLRAPPHIM',
        prompt: 'Tạo cơ sở dữ liệu tên “QLRAPPHIM” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['PHIM', 'PHONGCHIEU', 'SUATCHIEU', 'KHACHHANG', 'VE', 'COMBO_VE'],
        referenceSql: `CREATE TABLE PHIM (MaPhim CHAR(5) PRIMARY KEY, TenPhim VARCHAR(100), TheLoai VARCHAR(50), ThoiLuong INT, GioiHanTuoi INT);
CREATE TABLE PHONGCHIEU (MaPhong CHAR(5) PRIMARY KEY, TenPhong VARCHAR(50), LoaiPhong VARCHAR(20), SucChua INT);
CREATE TABLE SUATCHIEU (MaSuat CHAR(5) PRIMARY KEY, MaPhim CHAR(5) REFERENCES PHIM(MaPhim), MaPhong CHAR(5) REFERENCES PHONGCHIEU(MaPhong), NgayChieu SMALLDATETIME, GioBatDau VARCHAR(10), GiaVeGoc MONEY);
CREATE TABLE KHACHHANG (MaKH CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), NgaySinh SMALLDATETIME, SoDT VARCHAR(15), HangThe VARCHAR(20));
CREATE TABLE VE (MaVe CHAR(5) PRIMARY KEY, MaSuat CHAR(5) REFERENCES SUATCHIEU(MaSuat), MaKH CHAR(5) REFERENCES KHACHHANG(MaKH), GheNgoi VARCHAR(10), NgayMua SMALLDATETIME, TongTien MONEY, TrangThai VARCHAR(20));
CREATE TABLE COMBO_VE (MaVe CHAR(5) REFERENCES VE(MaVe), TenCombo VARCHAR(50), SoLuong INT, ThanhTien MONEY, PRIMARY KEY (MaVe, TenCombo));`,
      },
      {
        id: 'p03-q21',
        index: 2,
        title: '2.1. Ràng buộc giá vé phòng IMAX',
        prompt: 'Đối với phòng chiếu loại “IMAX”, sức chứa phải lớn hơn 100 ghế.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'PHONGCHIEU', 'SucChua'],
        referenceSql: `ALTER TABLE PHONGCHIEU ADD CONSTRAINT CK_PC_IMAX CHECK (LoaiPhong <> 'IMAX' OR SucChua > 100);`,
      },
      {
        id: 'p03-q22',
        index: 3,
        title: '2.2. Ràng buộc thời lượng phim',
        prompt: 'Thời lượng của mỗi bộ phim phải lớn hơn 60 phút.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'PHIM', 'ThoiLuong', '60'],
        referenceSql: `ALTER TABLE PHIM ADD CONSTRAINT CK_PHIM_TL CHECK (ThoiLuong > 60);`,
      },
      {
        id: 'p03-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra ngày mua vé <= ngày chiếu',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng VE. Nếu ngày mua vé (NgayMua) lớn hơn ngày chiếu (NgayChieu) của suất chiếu tương ứng thì báo lỗi và hủy giao dịch.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'VE', 'NgayMua', 'NgayChieu'],
        referenceSql: `CREATE TRIGGER TRG_VE_NGAYMUA
ON VE
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT * FROM inserted i
    JOIN SUATCHIEU s ON i.MaSuat = s.MaSuat
    WHERE i.NgayMua > s.NgayChieu
  )
  BEGIN
    RAISERROR('NgayMua khong duoc lon hon NgayChieu!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p03-q31',
        index: 5,
        title: '3.1. Phim thể loại Hành động chiếu tại phòng IMAX quý I-II/2025',
        prompt: 'Liệt kê các phim (MaPhim, TenPhim) thuộc thể loại “Hành động” được chiếu tại phòng loại “IMAX” trong 6 tháng đầu năm 2025.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT P.MaPhim, P.TenPhim
FROM PHIM P
JOIN SUATCHIEU SC ON P.MaPhim = SC.MaPhim
JOIN PHONGCHIEU PC ON SC.MaPhong = PC.MaPhong
WHERE P.TheLoai = 'Hanh dong'
  AND PC.LoaiPhong = 'IMAX'
  AND YEAR(SC.NgayChieu) = 2025
  AND MONTH(SC.NgayChieu) BETWEEN 1 AND 6;`,
      },
      {
        id: 'p03-q32',
        index: 6,
        title: '3.2. Số vé đã thanh toán theo từng phim năm 2025',
        prompt: 'Thống kê số lượng vé có trạng thái “Đã thanh toán” của mỗi phim trong năm 2025. Thông tin hiển thị: MaPhim, TenPhim, SoVeBan. Sắp xếp giảm dần theo SoVeBan.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT P.MaPhim, P.TenPhim, COUNT(V.MaVe) AS SoVeBan
FROM PHIM P
LEFT JOIN SUATCHIEU SC ON P.MaPhim = SC.MaPhim AND YEAR(SC.NgayChieu) = 2025
LEFT JOIN VE V ON SC.MaSuat = V.MaSuat AND V.TrangThai = 'Da thanh toan'
GROUP BY P.MaPhim, P.TenPhim
ORDER BY SoVeBan DESC;`,
      },
      {
        id: 'p03-q33',
        index: 7,
        title: '3.3. Khách hàng xem Lat Mat 8 nhưng không xem Mai năm 2025',
        prompt: 'Trong năm 2025, tìm các khách hàng (MaKH, HoTen) đã mua vé xem phim “Lat Mat 8” nhưng chưa mua vé xem phim “Mai”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT KH.MaKH, KH.HoTen
FROM KHACHHANG KH
JOIN VE V ON KH.MaKH = V.MaKH
JOIN SUATCHIEU SC ON V.MaSuat = SC.MaSuat
JOIN PHIM P ON SC.MaPhim = P.MaPhim
WHERE YEAR(SC.NgayChieu) = 2025 AND P.TenPhim = 'Lat Mat 8'
EXCEPT
SELECT KH.MaKH, KH.HoTen
FROM KHACHHANG KH
JOIN VE V ON KH.MaKH = V.MaKH
JOIN SUATCHIEU SC ON V.MaSuat = SC.MaSuat
JOIN PHIM P ON SC.MaPhim = P.MaPhim
WHERE YEAR(SC.NgayChieu) = 2025 AND P.TenPhim = 'Mai';`,
      },
      {
        id: 'p03-q34',
        index: 8,
        title: '3.4. Suất chiếu bán nhiều vé nhất có vé tổng tiền cao nhất',
        prompt: 'Trong các suất chiếu có số lượng vé đã thanh toán nhiều nhất năm 2025, tìm vé có tổng tiền cao nhất. Hiển thị: MaSuat, TenPhim, MaVe, TongTien.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH TopSuat AS (
  SELECT TOP 1 WITH TIES SC.MaSuat, P.TenPhim
  FROM SUATCHIEU SC
  JOIN PHIM P ON SC.MaPhim = P.MaPhim
  JOIN VE V ON SC.MaSuat = V.MaSuat
  WHERE YEAR(SC.NgayChieu) = 2025 AND V.TrangThai = 'Da thanh toan'
  GROUP BY SC.MaSuat, P.TenPhim
  ORDER BY COUNT(V.MaVe) DESC
)
SELECT TOP 1 WITH TIES TS.MaSuat, TS.TenPhim, V.MaVe, V.TongTien
FROM TopSuat TS
JOIN VE V ON TS.MaSuat = V.MaSuat
WHERE V.TrangThai = 'Da thanh toan'
ORDER BY V.TongTien DESC;`,
      },
      {
        id: 'p03-q35',
        index: 9,
        title: '3.5. Khách hàng đã xem tất cả các phim Hành động trong năm 2025',
        prompt: 'Liệt kê khách hàng (MaKH, HoTen) đã mua vé (trạng thái “Đã thanh toán”) cho tất cả các phim thuộc thể loại “Hành động” có chiếu trong năm 2025.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT KH.MaKH, KH.HoTen
FROM KHACHHANG KH
WHERE NOT EXISTS (
  SELECT * FROM PHIM P
  WHERE P.TheLoai = 'Hanh dong'
    AND EXISTS (SELECT * FROM SUATCHIEU SC WHERE SC.MaPhim = P.MaPhim AND YEAR(SC.NgayChieu) = 2025)
    AND NOT EXISTS (
      SELECT * FROM VE V
      JOIN SUATCHIEU SC ON V.MaSuat = SC.MaSuat
      WHERE V.MaKH = KH.MaKH AND SC.MaPhim = P.MaPhim AND V.TrangThai = 'Da thanh toan'
    )
);`,
      },
    ],
  },

  // ĐỀ ÔN 04 - QLCHUYENBAY
  {
    id: 'prac-de-04',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 04 - Quản lý Đặt vé máy bay (QLCHUYENBAY)',
    code: 'Đề Ôn 04',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLCHUYENBAY',
    schemaLabel: 'QLCHUYENBAY-On04',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Đặt vé máy bay” (QLCHUYENBAY) gồm các quan hệ sau:',
    tables: [
      {
        name: 'MAYBAY',
        description: 'Tân từ: Lưu trữ thông tin Máy bay (Mã MB, Hãng SX, Số ghế).',
        columns: [
          { name: 'MaMB', type: 'char(5)', pk: true },
          { name: 'HangSX', type: 'varchar(50)' },
          { name: 'SoGhe', type: 'int' },
        ],
      },
      {
        name: 'CHUYENBAY',
        description: 'Tân từ: Lưu trữ Chuyến bay (Mã CB, Mã MB, Sân bay đi, Sân bay đến, Ngày bay, Giá vé cơ bản, Trạng thái).',
        columns: [
          { name: 'MaCB', type: 'char(5)', pk: true },
          { name: 'MaMB', type: 'char(5)', fk: 'MAYBAY(MaMB)' },
          { name: 'SanBayDi', type: 'varchar(50)' },
          { name: 'SanBayDen', type: 'varchar(50)' },
          { name: 'NgayBay', type: 'smalldatetime' },
          { name: 'GiaVe', type: 'money' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'HANHKHACH',
        description: 'Tân từ: Lưu trữ Hành khách (Mã HK, Họ tên, CCCD, Số ĐT, Quốc tịch).',
        columns: [
          { name: 'MaHK', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'CCCD', type: 'varchar(12)' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'QuocTich', type: 'varchar(30)' },
        ],
      },
      {
        name: 'DATVE',
        description: 'Tân từ: Lưu trữ Đặt vé (Mã đặt vé, Mã CB, Mã HK, Ngày đặt, Hạng vé, Trạng thái).',
        columns: [
          { name: 'MaDV', type: 'char(5)', pk: true },
          { name: 'MaCB', type: 'char(5)', fk: 'CHUYENBAY(MaCB)' },
          { name: 'MaHK', type: 'char(5)', fk: 'HANHKHACH(MaHK)' },
          { name: 'NgayDat', type: 'smalldatetime' },
          { name: 'HangVe', type: 'varchar(20)' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'DICHVUBAY',
        description: 'Tân từ: Lưu trữ Dịch vụ bay (Mã DVB, Tên DVB, Đơn giá).',
        columns: [
          { name: 'MaDVB', type: 'char(5)', pk: true },
          { name: 'TenDVB', type: 'varchar(50)' },
          { name: 'DonGia', type: 'money' },
        ],
      },
      {
        name: 'CT_DICHVU',
        description: 'Tân từ: Chi tiết dịch vụ hành khách mua thêm theo vé (Mã đặt vé, Mã DVB, Số lượng, Thành tiền).',
        columns: [
          { name: 'MaDV', type: 'char(5)', pk: true, fk: 'DATVE(MaDV)' },
          { name: 'MaDVB', type: 'char(5)', pk: true, fk: 'DICHVUBAY(MaDVB)' },
          { name: 'SoLuong', type: 'int' },
          { name: 'ThanhTien', type: 'money' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE MAYBAY (MaMB TEXT PRIMARY KEY, HangSX TEXT, SoGhe INTEGER);
      CREATE TABLE CHUYENBAY (MaCB TEXT PRIMARY KEY, MaMB TEXT REFERENCES MAYBAY(MaMB), SanBayDi TEXT, SanBayDen TEXT, NgayBay TEXT, GiaVe REAL, TrangThai TEXT);
      CREATE TABLE HANHKHACH (MaHK TEXT PRIMARY KEY, HoTen TEXT, CCCD TEXT, SoDT TEXT, QuocTich TEXT);
      CREATE TABLE DATVE (MaDV TEXT PRIMARY KEY, MaCB TEXT REFERENCES CHUYENBAY(MaCB), MaHK TEXT REFERENCES HANHKHACH(MaHK), NgayDat TEXT, HangVe TEXT, TrangThai TEXT);
      CREATE TABLE DICHVUBAY (MaDVB TEXT PRIMARY KEY, TenDVB TEXT, DonGia REAL);
      CREATE TABLE CT_DICHVU (MaDV TEXT REFERENCES DATVE(MaDV), MaDVB TEXT REFERENCES DICHVUBAY(MaDVB), SoLuong INTEGER, ThanhTien REAL, PRIMARY KEY (MaDV, MaDVB));
    `,
    seedSql: `
      INSERT INTO MAYBAY VALUES
      ('MB001','Airbus A321',180),
      ('MB002','Boeing 787',280),
      ('MB003','Airbus A350',300);

      INSERT INTO CHUYENBAY VALUES
      ('CB001','MB002','Tan Son Nhat','Noi Bai','2025-02-15',2500000,'Hoan tat'),
      ('CB002','MB001','Tan Son Nhat','Da Nang','2025-03-20',1500000,'Hoan tat'),
      ('CB003','MB003','Noi Bai','Tan Son Nhat','2025-04-10',2800000,'Hoan tat'),
      ('CB004','MB002','Tan Son Nhat','Phu Quoc','2025-05-01',1800000,'Da len lich');

      INSERT INTO HANHKHACH VALUES
      ('HK001','Nguyen Minh Tuan','079199001122','0901234567','Viet Nam'),
      ('HK002','Tran Thi Lan','079198556677','0902345678','Viet Nam'),
      ('HK003','Le Quoc Cuong','079199223344','0903456789','Viet Nam'),
      ('HK004','John Smith','P12345678','0904567890','USA');

      INSERT INTO DATVE VALUES
      ('DV001','CB001','HK001','2025-02-01','Thuong gia','Da xuat ve'),
      ('DV002','CB001','HK002','2025-02-05','Pho thong','Da xuat ve'),
      ('DV003','CB001','HK003','2025-02-08','Thuong gia','Da xuat ve'),
      ('DV004','CB002','HK001','2025-03-10','Pho thong','Da xuat ve'),
      ('DV005','CB003','HK002','2025-04-01','Thuong gia','Da xuat ve'),
      ('DV006','CB003','HK004','2025-04-02','Pho thong','Da xuat ve'),
      ('DV007','CB004','HK001','2025-04-20','Thuong gia','Da huy');

      INSERT INTO DICHVUBAY VALUES
      ('DB001','Hanh ly ky gui 20kg',350000),
      ('DB002','Suat an nong',180000),
      ('DB003','Chon ghe uu tien',120000),
      ('DB004','Phong cho VIP',500000);

      INSERT INTO CT_DICHVU VALUES
      ('DV001','DB001',1,350000),('DV001','DB002',1,180000),('DV001','DB003',1,120000),
      ('DV002','DB001',2,700000),('DV002','DB002',1,180000),
      ('DV003','DB001',1,350000),('DV003','DB004',1,500000),
      ('DV004','DB001',1,350000),
      ('DV005','DB001',1,350000),('DV005','DB002',2,360000),
      ('DV006','DB002',1,180000);
    `,
    questions: [
      {
        id: 'p04-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLCHUYENBAY',
        prompt: 'Tạo cơ sở dữ liệu tên “QLCHUYENBAY” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['MAYBAY', 'CHUYENBAY', 'HANHKHACH', 'DATVE', 'DICHVUBAY', 'CT_DICHVU'],
        referenceSql: `CREATE TABLE MAYBAY (MaMB CHAR(5) PRIMARY KEY, HangSX VARCHAR(50), SoGhe INT);
CREATE TABLE CHUYENBAY (MaCB CHAR(5) PRIMARY KEY, MaMB CHAR(5) REFERENCES MAYBAY(MaMB), SanBayDi VARCHAR(50), SanBayDen VARCHAR(50), NgayBay SMALLDATETIME, GiaVe MONEY, TrangThai VARCHAR(20));
CREATE TABLE HANHKHACH (MaHK CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), CCCD VARCHAR(12), SoDT VARCHAR(15), QuocTich VARCHAR(30));
CREATE TABLE DATVE (MaDV CHAR(5) PRIMARY KEY, MaCB CHAR(5) REFERENCES CHUYENBAY(MaCB), MaHK CHAR(5) REFERENCES HANHKHACH(MaHK), NgayDat SMALLDATETIME, HangVe VARCHAR(20), TrangThai VARCHAR(20));
CREATE TABLE DICHVUBAY (MaDVB CHAR(5) PRIMARY KEY, TenDVB VARCHAR(50), DonGia MONEY);
CREATE TABLE CT_DICHVU (MaDV CHAR(5) REFERENCES DATVE(MaDV), MaDVB CHAR(5) REFERENCES DICHVUBAY(MaDVB), SoLuong INT, ThanhTien MONEY, PRIMARY KEY (MaDV, MaDVB));`,
      },
      {
        id: 'p04-q21',
        index: 2,
        title: '2.1. Ràng buộc sân bay đi khác sân bay đến',
        prompt: 'Sân bay đi (SanBayDi) phải khác sân bay đến (SanBayDen).',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'CHUYENBAY', 'SanBayDi', 'SanBayDen'],
        referenceSql: `ALTER TABLE CHUYENBAY ADD CONSTRAINT CK_CB_SANBAY CHECK (SanBayDi <> SanBayDen);`,
      },
      {
        id: 'p04-q22',
        index: 3,
        title: '2.2. Ràng buộc hạng vé hợp lệ',
        prompt: 'Hạng vé (HangVe) chỉ được phép là “Thương gia” hoặc “Phổ thông”.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'DATVE', 'HangVe', 'IN'],
        referenceSql: `ALTER TABLE DATVE ADD CONSTRAINT CK_DV_HANGVE CHECK (HangVe IN ('Thuong gia', 'Pho thong'));`,
      },
      {
        id: 'p04-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra ngày đặt vé <= ngày bay',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng DATVE. Nếu ngày đặt vé (NgayDat) lớn hơn ngày bay (NgayBay) của chuyến bay tương ứng, báo lỗi và hủy giao dịch.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'DATVE', 'NgayDat', 'NgayBay'],
        referenceSql: `CREATE TRIGGER TRG_DATVE_NGAY
ON DATVE
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT * FROM inserted i
    JOIN CHUYENBAY cb ON i.MaCB = cb.MaCB
    WHERE i.NgayDat > cb.NgayBay
  )
  BEGIN
    RAISERROR('NgayDat phai <= NgayBay!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p04-q31',
        index: 5,
        title: '3.1. Dịch vụ bay sử dụng ở hạng Thương gia quý I/2025',
        prompt: 'Liệt kê các dịch vụ bay (MaDVB, TenDVB) được hành khách đặt trong quý I năm 2025 ở các vé hạng “Thương gia” có trạng thái “Đã xuất vé”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT DB.MaDVB, DB.TenDVB
FROM DICHVUBAY DB
JOIN CT_DICHVU CT ON DB.MaDVB = CT.MaDVB
JOIN DATVE DV ON CT.MaDV = DV.MaDV
WHERE YEAR(DV.NgayDat) = 2025
  AND DATEPART(QUARTER, DV.NgayDat) = 1
  AND DV.HangVe = 'Thuong gia'
  AND DV.TrangThai = 'Da xuat ve';`,
      },
      {
        id: 'p04-q32',
        index: 6,
        title: '3.2. Số vé đã xuất của từng chuyến bay năm 2025',
        prompt: 'Thống kê số lượng vé có trạng thái “Đã xuất vé” của từng chuyến bay trong năm 2025. Thông tin hiển thị: MaCB, SanBayDi, SanBayDen, SoVe. Sắp xếp giảm dần theo SoVe.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT CB.MaCB, CB.SanBayDi, CB.SanBayDen, COUNT(DV.MaDV) AS SoVe
FROM CHUYENBAY CB
LEFT JOIN DATVE DV ON CB.MaCB = DV.MaCB AND DV.TrangThai = 'Da xuat ve'
WHERE YEAR(CB.NgayBay) = 2025
GROUP BY CB.MaCB, CB.SanBayDi, CB.SanBayDen
ORDER BY SoVe DESC;`,
      },
      {
        id: 'p04-q33',
        index: 7,
        title: '3.3. Vé mua Hành lý ký gửi 20kg nhưng không mua Phòng chờ VIP',
        prompt: 'Tìm các vé đã xuất (MaDV) trong năm 2025 có mua dịch vụ “Hanh ly ky gui 20kg” nhưng không mua dịch vụ “Phong cho VIP”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DV.MaDV
FROM DATVE DV
JOIN CT_DICHVU CT ON DV.MaDV = CT.MaDV
JOIN DICHVUBAY DB ON CT.MaDVB = DB.MaDVB
WHERE YEAR(DV.NgayDat) = 2025 AND DV.TrangThai = 'Da xuat ve' AND DB.TenDVB = 'Hanh ly ky gui 20kg'
EXCEPT
SELECT DV.MaDV
FROM DATVE DV
JOIN CT_DICHVU CT ON DV.MaDV = CT.MaDV
JOIN DICHVUBAY DB ON CT.MaDVB = DB.MaDVB
WHERE DB.TenDVB = 'Phong cho VIP';`,
      },
      {
        id: 'p04-q34',
        index: 8,
        title: '3.4. Chuyến bay nhiều vé nhất có vé tổng tiền dịch vụ cao nhất',
        prompt: 'Trong các chuyến bay có số vé đã xuất nhiều nhất năm 2025, tìm vé có tổng tiền dịch vụ mua thêm cao nhất. Hiển thị: MaCB, MaDV, TongTienDV.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH TopCB AS (
  SELECT TOP 1 WITH TIES CB.MaCB
  FROM CHUYENBAY CB
  JOIN DATVE DV ON CB.MaCB = DV.MaCB
  WHERE YEAR(CB.NgayBay) = 2025 AND DV.TrangThai = 'Da xuat ve'
  GROUP BY CB.MaCB
  ORDER BY COUNT(DV.MaDV) DESC
),
DV_Tong AS (
  SELECT MaDV, SUM(ThanhTien) AS TongTienDV
  FROM CT_DICHVU
  GROUP BY MaDV
)
SELECT TOP 1 WITH TIES T.MaCB, DV.MaDV, DT.TongTienDV
FROM TopCB T
JOIN DATVE DV ON T.MaCB = DV.MaCB
JOIN DV_Tong DT ON DV.MaDV = DT.MaDV
ORDER BY DT.TongTienDV DESC;`,
      },
      {
        id: 'p04-q35',
        index: 9,
        title: '3.5. Dịch vụ bay được dùng bởi cả 3 hành khách có tổng chi phí DV cao nhất',
        prompt: 'Liệt kê các dịch vụ bay (MaDVB, TenDVB) không bao gồm “Chon ghe uu tien”, được sử dụng bởi cả 3 hành khách có tổng tiền dịch vụ cao nhất.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH Top3HK AS (
  SELECT TOP 3 DV.MaHK
  FROM DATVE DV
  JOIN CT_DICHVU CT ON DV.MaDV = CT.MaDV
  GROUP BY DV.MaHK
  ORDER BY SUM(CT.ThanhTien) DESC
)
SELECT DB.MaDVB, DB.TenDVB
FROM DICHVUBAY DB
WHERE DB.TenDVB <> 'Chon ghe uu tien'
  AND NOT EXISTS (
    SELECT * FROM Top3HK H
    WHERE NOT EXISTS (
      SELECT * FROM DATVE DV
      JOIN CT_DICHVU CT ON DV.MaDV = CT.MaDV
      WHERE DV.MaHK = H.MaHK AND CT.MaDVB = DB.MaDVB
    )
  );`,
      },
    ],
  },

  // ĐỀ ÔN 05 - QLGYM
  {
    id: 'prac-de-05',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 05 - Quản lý Phòng tập Gym & PT (QLGYM)',
    code: 'Đề Ôn 05',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLGYM',
    schemaLabel: 'QLGYM-On05',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Phòng tập Gym & PT” (QLGYM) gồm các quan hệ sau:',
    tables: [
      {
        name: 'HOIVIEN',
        description: 'Tân từ: Lưu trữ Hội viên (Mã HV, Họ tên, Giới tính, Số ĐT, Ngày gia nhập).',
        columns: [
          { name: 'MaHV', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'GioiTinh', type: 'varchar(10)' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'NgayGiaNhap', type: 'smalldatetime' },
        ],
      },
      {
        name: 'HLV',
        description: 'Tân từ: Lưu trữ Huấn luyện viên (Mã HLV, Họ tên, Chuyên môn, Số năm KN).',
        columns: [
          { name: 'MaHLV', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'ChuyenMon', type: 'varchar(50)' },
          { name: 'SoNamKN', type: 'int' },
        ],
      },
      {
        name: 'GOITAP',
        description: 'Tân từ: Lưu trữ Gói tập (Mã gói, Tên gói, Loại gói, Thời hạn tháng, Giá gói).',
        columns: [
          { name: 'MaGoi', type: 'char(5)', pk: true },
          { name: 'TenGoi', type: 'varchar(50)' },
          { name: 'LoaiGoi', type: 'varchar(30)' },
          { name: 'ThoiHanThang', type: 'int' },
          { name: 'GiaGoi', type: 'money' },
        ],
      },
      {
        name: 'DANGKY',
        description: 'Tân từ: Lưu trữ Đăng ký gói tập (Mã ĐK, Mã HV, Mã gói, Ngày ĐK, Ngày hết hạn, Trạng thái).',
        columns: [
          { name: 'MaDK', type: 'char(5)', pk: true },
          { name: 'MaHV', type: 'char(5)', fk: 'HOIVIEN(MaHV)' },
          { name: 'MaGoi', type: 'char(5)', fk: 'GOITAP(MaGoi)' },
          { name: 'NgayDK', type: 'smalldatetime' },
          { name: 'NgayHetHan', type: 'smalldatetime' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'BUOITAP',
        description: 'Tân từ: Lịch sử tập cùng PT (Mã ĐK, Mã HLV, Ngày tập, Số giờ, Phí PT).',
        columns: [
          { name: 'MaDK', type: 'char(5)', pk: true, fk: 'DANGKY(MaDK)' },
          { name: 'MaHLV', type: 'char(5)', pk: true, fk: 'HLV(MaHLV)' },
          { name: 'NgayTap', type: 'smalldatetime', pk: true },
          { name: 'SoGio', type: 'int' },
          { name: 'PhiPT', type: 'money' },
        ],
      },
      {
        name: 'THANHTOAN',
        description: 'Tân từ: Lưu trữ Thanh toán (Mã TT, Mã ĐK, Số tiền, Hình thức, Ngày thanh toán).',
        columns: [
          { name: 'MaTT', type: 'char(5)', pk: true },
          { name: 'MaDK', type: 'char(5)', fk: 'DANGKY(MaDK)' },
          { name: 'SoTien', type: 'money' },
          { name: 'HinhThuc', type: 'varchar(20)' },
          { name: 'NgayTT', type: 'smalldatetime' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE HOIVIEN (MaHV TEXT PRIMARY KEY, HoTen TEXT, GioiTinh TEXT, SoDT TEXT, NgayGiaNhap TEXT);
      CREATE TABLE HLV (MaHLV TEXT PRIMARY KEY, HoTen TEXT, ChuyenMon TEXT, SoNamKN INTEGER);
      CREATE TABLE GOITAP (MaGoi TEXT PRIMARY KEY, TenGoi TEXT, LoaiGoi TEXT, ThoiHanThang INTEGER, GiaGoi REAL);
      CREATE TABLE DANGKY (MaDK TEXT PRIMARY KEY, MaHV TEXT REFERENCES HOIVIEN(MaHV), MaGoi TEXT REFERENCES GOITAP(MaGoi), NgayDK TEXT, NgayHetHan TEXT, TrangThai TEXT);
      CREATE TABLE BUOITAP (MaDK TEXT REFERENCES DANGKY(MaDK), MaHLV TEXT REFERENCES HLV(MaHLV), NgayTap TEXT, SoGio INTEGER, PhiPT REAL, PRIMARY KEY (MaDK, MaHLV, NgayTap));
      CREATE TABLE THANHTOAN (MaTT TEXT PRIMARY KEY, MaDK TEXT REFERENCES DANGKY(MaDK), SoTien REAL, HinhThuc TEXT, NgayTT TEXT);
    `,
    seedSql: `
      INSERT INTO HOIVIEN VALUES
      ('HV001','Nguyen Thanh Dat','Nam','0901112233','2024-01-10'),
      ('HV002','Le Thi Bich Ngoc','Nu','0902223344','2024-05-15'),
      ('HV003','Tran Hoang Long','Nam','0903334455','2025-01-05'),
      ('HV004','Pham Minh Khue','Nu','0904445566','2025-02-20');

      INSERT INTO HLV VALUES
      ('PT001','Coach Minh','Tang co',5),
      ('PT002','Coach Linh','Giam mo',4),
      ('PT003','Coach Khoa','Yoga',6);

      INSERT INTO GOITAP VALUES
      ('GT001','Goi 1 Thang','Basic',1,500000),
      ('GT002','Goi 6 Thang','VIP',6,2800000),
      ('GT003','Goi 12 Thang','VIP',12,5000000);

      INSERT INTO DANGKY VALUES
      ('DK001','HV001','GT003','2025-01-10','2026-01-10','Hoat dong'),
      ('DK002','HV002','GT002','2025-02-01','2025-08-01','Hoat dong'),
      ('DK003','HV003','GT003','2025-03-01','2026-03-01','Hoat dong'),
      ('DK004','HV004','GT001','2025-04-01','2025-05-01','Het han');

      INSERT INTO BUOITAP VALUES
      ('DK001','PT001','2025-01-15',2,800000),
      ('DK001','PT002','2025-01-20',1,350000),
      ('DK002','PT001','2025-02-10',2,800000),
      ('DK002','PT002','2025-02-12',2,700000),
      ('DK003','PT001','2025-03-05',3,1200000),
      ('DK003','PT003','2025-03-10',1,400000),
      ('DK004','PT003','2025-04-05',1,400000);

      INSERT INTO THANHTOAN VALUES
      ('TT001','DK001',5000000,'Chuyen khoan','2025-01-10'),
      ('TT002','DK002',2800000,'Tien mat','2025-02-01'),
      ('TT003','DK003',5000000,'Chuyen khoan','2025-03-01'),
      ('TT004','DK004',500000,'Tien mat','2025-04-01');
    `,
    questions: [
      {
        id: 'p05-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLGYM',
        prompt: 'Tạo cơ sở dữ liệu tên “QLGYM” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['HOIVIEN', 'HLV', 'GOITAP', 'DANGKY', 'BUOITAP', 'THANHTOAN'],
        referenceSql: `CREATE TABLE HOIVIEN (MaHV CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), GioiTinh VARCHAR(10), SoDT VARCHAR(15), NgayGiaNhap SMALLDATETIME);
CREATE TABLE HLV (MaHLV CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), ChuyenMon VARCHAR(50), SoNamKN INT);
CREATE TABLE GOITAP (MaGoi CHAR(5) PRIMARY KEY, TenGoi VARCHAR(50), LoaiGoi VARCHAR(30), ThoiHanThang INT, GiaGoi MONEY);
CREATE TABLE DANGKY (MaDK CHAR(5) PRIMARY KEY, MaHV CHAR(5) REFERENCES HOIVIEN(MaHV), MaGoi CHAR(5) REFERENCES GOITAP(MaGoi), NgayDK SMALLDATETIME, NgayHetHan SMALLDATETIME, TrangThai VARCHAR(20));
CREATE TABLE BUOITAP (MaDK CHAR(5) REFERENCES DANGKY(MaDK), MaHLV CHAR(5) REFERENCES HLV(MaHLV), NgayTap SMALLDATETIME, SoGio INT, PhiPT MONEY, PRIMARY KEY (MaDK, MaHLV, NgayTap));
CREATE TABLE THANHTOAN (MaTT CHAR(5) PRIMARY KEY, MaDK CHAR(5) REFERENCES DANGKY(MaDK), SoTien MONEY, HinhThuc VARCHAR(20), NgayTT SMALLDATETIME);`,
      },
      {
        id: 'p05-q21',
        index: 2,
        title: '2.1. Ràng buộc giá gói VIP >= 2.000.000',
        prompt: 'Đối với các gói tập loại “VIP”, giá gói phải lớn hơn hoặc bằng 2.000.000 đồng.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'GOITAP', 'GiaGoi'],
        referenceSql: `ALTER TABLE GOITAP ADD CONSTRAINT CK_GT_VIP CHECK (LoaiGoi <> 'VIP' OR GiaGoi >= 2000000);`,
      },
      {
        id: 'p05-q22',
        index: 3,
        title: '2.2. Ràng buộc số năm kinh nghiệm HLV',
        prompt: 'Số năm kinh nghiệm (SoNamKN) của huấn luyện viên phải lớn hơn hoặc bằng 1.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'HLV', 'SoNamKN'],
        referenceSql: `ALTER TABLE HLV ADD CONSTRAINT CK_HLV_KN CHECK (SoNamKN >= 1);`,
      },
      {
        id: 'p05-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra ngày tập nằm trong thời hạn gói',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng BUOITAP. Nếu ngày tập (NgayTap) không nằm trong khoảng từ NgayDK đến NgayHetHan của đăng ký tương ứng, báo lỗi và hủy giao dịch.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'BUOITAP', 'NgayTap', 'NgayDK', 'NgayHetHan'],
        referenceSql: `CREATE TRIGGER TRG_BUOITAP_NGAY
ON BUOITAP
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT * FROM inserted i
    JOIN DANGKY d ON i.MaDK = d.MaDK
    WHERE i.NgayTap < d.NgayDK OR i.NgayTap > d.NgayHetHan
  )
  BEGIN
    RAISERROR('NgayTap phai nam trong thoi han goi tap!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p05-q31',
        index: 5,
        title: '3.1. HLV dạy hội viên gói VIP trong quý I/2025',
        prompt: 'Liệt kê các huấn luyện viên (MaHLV, HoTen) đã dạy trong quý I năm 2025 cho các đăng ký thuộc gói loại “VIP” có trạng thái “Hoạt động”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT H.MaHLV, H.HoTen
FROM HLV H
JOIN BUOITAP BT ON H.MaHLV = BT.MaHLV
JOIN DANGKY DK ON BT.MaDK = DK.MaDK
JOIN GOITAP GT ON DK.MaGoi = GT.MaGoi
WHERE YEAR(BT.NgayTap) = 2025
  AND DATEPART(QUARTER, BT.NgayTap) = 1
  AND GT.LoaiGoi = 'VIP'
  AND DK.TrangThai = 'Hoat dong';`,
      },
      {
        id: 'p05-q32',
        index: 6,
        title: '3.2. Tổng số giờ dạy của từng HLV năm 2025',
        prompt: 'Trong năm 2025, thống kê tổng số giờ đã dạy của từng huấn luyện viên. Thông tin hiển thị: MaHLV, HoTen, TongGio. Sắp xếp giảm dần theo TongGio.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT H.MaHLV, H.HoTen, IFNULL(SUM(BT.SoGio), 0) AS TongGio
FROM HLV H
LEFT JOIN BUOITAP BT ON H.MaHLV = BT.MaHLV AND YEAR(BT.NgayTap) = 2025
GROUP BY H.MaHLV, H.HoTen
ORDER BY TongGio DESC;`,
      },
      {
        id: 'p05-q33',
        index: 7,
        title: '3.3. Đăng ký tập với Coach Minh nhưng không tập với Coach Yoga',
        prompt: 'Tìm các mã đăng ký (MaDK) có buổi tập với huấn luyện viên chuyên môn “Tang co” nhưng không tập với huấn luyện viên chuyên môn “Yoga”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT BT.MaDK
FROM BUOITAP BT
JOIN HLV H ON BT.MaHLV = H.MaHLV
WHERE H.ChuyenMon = 'Tang co'
EXCEPT
SELECT BT.MaDK
FROM BUOITAP BT
JOIN HLV H ON BT.MaHLV = H.MaHLV
WHERE H.ChuyenMon = 'Yoga';`,
      },
      {
        id: 'p05-q34',
        index: 8,
        title: '3.4. HLV có tổng giờ dạy cao nhất ở đăng ký có tổng phí PT thấp nhất',
        prompt: 'Trong các huấn luyện viên có tổng số giờ dạy cao nhất năm 2025, tìm đăng ký có tổng phí PT thấp nhất đã tập với HLV đó. Hiển thị: MaHLV, HoTen, MaDK, TongPhiPT.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH TopHLV AS (
  SELECT TOP 1 WITH TIES H.MaHLV, H.HoTen
  FROM HLV H
  JOIN BUOITAP BT ON H.MaHLV = BT.MaHLV
  WHERE YEAR(BT.NgayTap) = 2025
  GROUP BY H.MaHLV, H.HoTen
  ORDER BY SUM(BT.SoGio) DESC
),
DK_Phi AS (
  SELECT MaDK, SUM(PhiPT) AS TongPhiPT
  FROM BUOITAP
  GROUP BY MaDK
)
SELECT TOP 1 WITH TIES T.MaHLV, T.HoTen, D.MaDK, D.TongPhiPT
FROM TopHLV T
JOIN BUOITAP BT ON T.MaHLV = BT.MaHLV
JOIN DK_Phi D ON BT.MaDK = D.MaDK
ORDER BY D.TongPhiPT ASC;`,
      },
      {
        id: 'p05-q35',
        index: 9,
        title: '3.5. HLV dạy cả 3 hội viên có tổng tiền thanh toán cao nhất',
        prompt: 'Liệt kê các huấn luyện viên (MaHLV, HoTen) không thuộc chuyên môn “Yoga”, đã dạy cho cả 3 hội viên có tổng số tiền thanh toán cao nhất.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH Top3HV AS (
  SELECT TOP 3 DK.MaHV
  FROM DANGKY DK
  JOIN THANHTOAN TT ON DK.MaDK = TT.MaDK
  GROUP BY DK.MaHV
  ORDER BY SUM(TT.SoTien) DESC
)
SELECT H.MaHLV, H.HoTen
FROM HLV H
WHERE H.ChuyenMon <> 'Yoga'
  AND NOT EXISTS (
    SELECT * FROM Top3HV V
    WHERE NOT EXISTS (
      SELECT * FROM DANGKY DK
      JOIN BUOITAP BT ON DK.MaDK = BT.MaDK
      WHERE DK.MaHV = V.MaHV AND BT.MaHLV = H.MaHLV
    )
  );`,
      },
    ],
  },
];
