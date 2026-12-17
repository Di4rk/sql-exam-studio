import type { Assignment } from './types';
import { PRACTICE_CLASS } from './practiceExams1to5';

export const PRACTICE_EXAMS_6_TO_10: Assignment[] = [
  // ĐỀ ÔN 06 - QLNHAHANG
  {
    id: 'prac-de-06',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 06 - Quản lý Chuỗi Nhà hàng (QLNHAHANG)',
    code: 'Đề Ôn 06',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLNHAHANG',
    schemaLabel: 'QLNHAHANG-On06',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Chuỗi Nhà hàng” (QLNHAHANG) gồm các quan hệ sau:',
    tables: [
      {
        name: 'BANAN',
        description: 'Tân từ: Lưu trữ Bàn ăn (Mã bàn, Khu vực, Số chỗ ngồi, Trạng thái).',
        columns: [
          { name: 'MaBan', type: 'char(5)', pk: true },
          { name: 'KhuVuc', type: 'varchar(30)' },
          { name: 'SoCho', type: 'int' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'MONAN',
        description: 'Tân từ: Lưu trữ Món ăn / Thức uống (Mã món, Tên món, Loại món, Đơn giá).',
        columns: [
          { name: 'MaMon', type: 'char(5)', pk: true },
          { name: 'TenMon', type: 'varchar(50)' },
          { name: 'LoaiMon', type: 'varchar(30)' },
          { name: 'DonGia', type: 'money' },
        ],
      },
      {
        name: 'KHACHHANG',
        description: 'Tân từ: Lưu trữ Khách hàng (Mã KH, Họ tên, Số ĐT, Hạng thành viên).',
        columns: [
          { name: 'MaKH', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'HangTV', type: 'varchar(20)' },
        ],
      },
      {
        name: 'HOADON',
        description: 'Tân từ: Lưu trữ Hóa đơn ăn uống (Mã HĐ, Mã bàn, Mã KH, Ngày lập, Tổng tiền, Trạng thái).',
        columns: [
          { name: 'MaHD', type: 'char(5)', pk: true },
          { name: 'MaBan', type: 'char(5)', fk: 'BANAN(MaBan)' },
          { name: 'MaKH', type: 'char(5)', fk: 'KHACHHANG(MaKH)' },
          { name: 'NgayLap', type: 'smalldatetime' },
          { name: 'TongTien', type: 'money' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'CT_HOADON',
        description: 'Tân từ: Chi tiết món ăn đã gọi trong hóa đơn (Mã HĐ, Mã món, Số lượng, Thành tiền).',
        columns: [
          { name: 'MaHD', type: 'char(5)', pk: true, fk: 'HOADON(MaHD)' },
          { name: 'MaMon', type: 'char(5)', pk: true, fk: 'MONAN(MaMon)' },
          { name: 'SoLuong', type: 'int' },
          { name: 'ThanhTien', type: 'money' },
        ],
      },
      {
        name: 'THANHTOAN',
        description: 'Tân từ: Lưu trữ Thanh toán hóa đơn (Mã TT, Mã HĐ, Phương thức, Số tiền, Ngày thanh toán).',
        columns: [
          { name: 'MaTT', type: 'char(5)', pk: true },
          { name: 'MaHD', type: 'char(5)', fk: 'HOADON(MaHD)' },
          { name: 'PhuongThuc', type: 'varchar(20)' },
          { name: 'SoTien', type: 'money' },
          { name: 'NgayTT', type: 'smalldatetime' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE BANAN (MaBan TEXT PRIMARY KEY, KhuVuc TEXT, SoCho INTEGER, TrangThai TEXT);
      CREATE TABLE MONAN (MaMon TEXT PRIMARY KEY, TenMon TEXT, LoaiMon TEXT, DonGia REAL);
      CREATE TABLE KHACHHANG (MaKH TEXT PRIMARY KEY, HoTen TEXT, SoDT TEXT, HangTV TEXT);
      CREATE TABLE HOADON (MaHD TEXT PRIMARY KEY, MaBan TEXT REFERENCES BANAN(MaBan), MaKH TEXT REFERENCES KHACHHANG(MaKH), NgayLap TEXT, TongTien REAL, TrangThai TEXT);
      CREATE TABLE CT_HOADON (MaHD TEXT REFERENCES HOADON(MaHD), MaMon TEXT REFERENCES MONAN(MaMon), SoLuong INTEGER, ThanhTien REAL, PRIMARY KEY (MaHD, MaMon));
      CREATE TABLE THANHTOAN (MaTT TEXT PRIMARY KEY, MaHD TEXT REFERENCES HOADON(MaHD), PhuongThuc TEXT, SoTien REAL, NgayTT TEXT);
    `,
    seedSql: `
      INSERT INTO BANAN VALUES
      ('B0001','VIP',8,'Trong'),('B0002','San vuon',4,'Trong'),('B0003','VIP',10,'Dang dung');

      INSERT INTO MONAN VALUES
      ('M0001','Lau hai san','Mon chinh',450000),
      ('M0002','Bo bit tet','Mon chinh',320000),
      ('M0003','Salad ca hoi','Khai vi',140000),
      ('M0004','Tra dao cam sa','Thuc uong',45000);

      INSERT INTO KHACHHANG VALUES
      ('KH001','Nguyen Van Minh','0901112233','Vang'),
      ('KH002','Tran Thi Thu','0902223344','Kim cuong'),
      ('KH003','Le Hoang Nam','0903334455','Bac'),
      ('KH004','Pham Anh Tuan','0904445566','Dong');

      INSERT INTO HOADON VALUES
      ('HD001','B0001','KH001','2025-01-12',910000,'Da thanh toan'),
      ('HD002','B0001','KH002','2025-02-14',815000,'Da thanh toan'),
      ('HD003','B0002','KH003','2025-03-08',585000,'Da thanh toan'),
      ('HD004','B0003','KH001','2025-04-10',635000,'Da thanh toan'),
      ('HD005','B0001','KH002','2025-05-01',1040000,'Da thanh toan'),
      ('HD006','B0002','KH004','2025-05-15',185000,'Da huy');

      INSERT INTO CT_HOADON VALUES
      ('HD001','M0001',1,450000),('HD001','M0002',1,320000),('HD001','M0003',1,140000),
      ('HD002','M0001',1,450000),('HD002','M0002',1,320000),('HD002','M0004',1,45000),
      ('HD003','M0001',1,450000),('HD003','M0004',3,135000),
      ('HD004','M0001',1,450000),('HD004','M0003',1,140000),('HD004','M0004',1,45000),
      ('HD005','M0001',2,900000),('HD005','M0003',1,140000),
      ('HD006','M0003',1,140000),('HD006','M0004',1,45000);

      INSERT INTO THANHTOAN VALUES
      ('TT001','HD001','Chuyen khoan',910000,'2025-01-12'),
      ('TT002','HD002','The tin dung',815000,'2025-02-14'),
      ('TT003','HD003','Tien mat',585000,'2025-03-08'),
      ('TT004','HD004','Chuyen khoan',635000,'2025-04-10'),
      ('TT005','HD005','Chuyen khoan',1040000,'2025-05-01');
    `,
    questions: [
      {
        id: 'p06-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLNHAHANG',
        prompt: 'Tạo cơ sở dữ liệu tên “QLNHAHANG” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['BANAN', 'MONAN', 'KHACHHANG', 'HOADON', 'CT_HOADON', 'THANHTOAN'],
        referenceSql: `CREATE TABLE BANAN (MaBan CHAR(5) PRIMARY KEY, KhuVuc VARCHAR(30), SoCho INT, TrangThai VARCHAR(20));
CREATE TABLE MONAN (MaMon CHAR(5) PRIMARY KEY, TenMon VARCHAR(50), LoaiMon VARCHAR(30), DonGia MONEY);
CREATE TABLE KHACHHANG (MaKH CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), SoDT VARCHAR(15), HangTV VARCHAR(20));
CREATE TABLE HOADON (MaHD CHAR(5) PRIMARY KEY, MaBan CHAR(5) REFERENCES BANAN(MaBan), MaKH CHAR(5) REFERENCES KHACHHANG(MaKH), NgayLap SMALLDATETIME, TongTien MONEY, TrangThai VARCHAR(20));
CREATE TABLE CT_HOADON (MaHD CHAR(5) REFERENCES HOADON(MaHD), MaMon CHAR(5) REFERENCES MONAN(MaMon), SoLuong INT, ThanhTien MONEY, PRIMARY KEY (MaHD, MaMon));
CREATE TABLE THANHTOAN (MaTT CHAR(5) PRIMARY KEY, MaHD CHAR(5) REFERENCES HOADON(MaHD), PhuongThuc VARCHAR(20), SoTien MONEY, NgayTT SMALLDATETIME);`,
      },
      {
        id: 'p06-q21',
        index: 2,
        title: '2.1. Ràng buộc số chỗ ngồi bàn VIP',
        prompt: 'Đối với bàn ăn thuộc khu vực “VIP”, số chỗ ngồi phải lớn hơn hoặc bằng 6.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'BANAN', 'SoCho'],
        referenceSql: `ALTER TABLE BANAN ADD CONSTRAINT CK_BAN_VIP CHECK (KhuVuc <> 'VIP' OR SoCho >= 6);`,
      },
      {
        id: 'p06-q22',
        index: 3,
        title: '2.2. Ràng buộc đơn giá món ăn',
        prompt: 'Đơn giá món ăn phải lớn hơn 0.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'MONAN', 'DonGia'],
        referenceSql: `ALTER TABLE MONAN ADD CONSTRAINT CK_MON_GIA CHECK (DonGia > 0);`,
      },
      {
        id: 'p06-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra ngày thanh toán >= ngày lập hóa đơn',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng THANHTOAN. Nếu ngày thanh toán (NgayTT) nhỏ hơn ngày lập (NgayLap) của hóa đơn tương ứng, báo lỗi và hủy giao dịch.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'THANHTOAN', 'NgayTT', 'NgayLap'],
        referenceSql: `CREATE TRIGGER TRG_TT_HD_NGAY
ON THANHTOAN
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT * FROM inserted i
    JOIN HOADON h ON i.MaHD = h.MaHD
    WHERE i.NgayTT < h.NgayLap
  )
  BEGIN
    RAISERROR('NgayTT phai >= NgayLap!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p06-q31',
        index: 5,
        title: '3.1. Món ăn đặt tại bàn VIP trong quý I/2025',
        prompt: 'Liệt kê các món ăn (MaMon, TenMon) được gọi trong quý I năm 2025 tại bàn thuộc khu vực “VIP” có hóa đơn trạng thái “Đã thanh toán”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT M.MaMon, M.TenMon
FROM MONAN M
JOIN CT_HOADON CT ON M.MaMon = CT.MaMon
JOIN HOADON HD ON CT.MaHD = HD.MaHD
JOIN BANAN B ON HD.MaBan = B.MaBan
WHERE YEAR(HD.NgayLap) = 2025
  AND DATEPART(QUARTER, HD.NgayLap) = 1
  AND B.KhuVuc = 'VIP'
  AND HD.TrangThai = 'Da thanh toan';`,
      },
      {
        id: 'p06-q32',
        index: 6,
        title: '3.2. Số lượt hóa đơn đã thanh toán theo từng bàn năm 2025',
        prompt: 'Thống kê số hóa đơn có trạng thái “Đã thanh toán” của từng bàn ăn trong năm 2025. Thông tin hiển thị: MaBan, KhuVuc, SoHoaDon. Sắp xếp giảm dần theo SoHoaDon.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT B.MaBan, B.KhuVuc, COUNT(HD.MaHD) AS SoHoaDon
FROM BANAN B
LEFT JOIN HOADON HD ON B.MaBan = HD.MaBan
  AND HD.TrangThai = 'Da thanh toan'
  AND YEAR(HD.NgayLap) = 2025
GROUP BY B.MaBan, B.KhuVuc
ORDER BY SoHoaDon DESC;`,
      },
      {
        id: 'p06-q33',
        index: 7,
        title: '3.3. Hóa đơn gọi Lẩu hải sản nhưng không gọi Bò bít tết',
        prompt: 'Tìm các hóa đơn đã thanh toán (MaHD) có gọi món “Lau hai san” nhưng không gọi món “Bo bit tet”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT HD.MaHD
FROM HOADON HD
JOIN CT_HOADON CT ON HD.MaHD = CT.MaHD
JOIN MONAN M ON CT.MaMon = M.MaMon
WHERE HD.TrangThai = 'Da thanh toan' AND M.TenMon = 'Lau hai san'
EXCEPT
SELECT HD.MaHD
FROM HOADON HD
JOIN CT_HOADON CT ON HD.MaHD = CT.MaHD
JOIN MONAN M ON CT.MaMon = M.MaMon
WHERE M.TenMon = 'Bo bit tet';`,
      },
      {
        id: 'p06-q34',
        index: 8,
        title: '3.4. Món bán chạy nhất 2025 trong hóa đơn tổng tiền thấp nhất',
        prompt: 'Trong các món có tổng số lượng gọi nhiều nhất trong các hóa đơn đã thanh toán năm 2025, tìm hóa đơn có tổng tiền thấp nhất đã gọi món đó. Hiển thị: MaMon, TenMon, MaHD, TongTien.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH TopMon AS (
  SELECT TOP 1 WITH TIES M.MaMon, M.TenMon
  FROM MONAN M
  JOIN CT_HOADON CT ON M.MaMon = CT.MaMon
  JOIN HOADON HD ON CT.MaHD = HD.MaHD
  WHERE YEAR(HD.NgayLap) = 2025 AND HD.TrangThai = 'Da thanh toan'
  GROUP BY M.MaMon, M.TenMon
  ORDER BY SUM(CT.SoLuong) DESC
)
SELECT TOP 1 WITH TIES TM.MaMon, TM.TenMon, HD.MaHD, HD.TongTien
FROM TopMon TM
JOIN CT_HOADON CT ON TM.MaMon = CT.MaMon
JOIN HOADON HD ON CT.MaHD = HD.MaHD
WHERE HD.TrangThai = 'Da thanh toan'
ORDER BY HD.TongTien ASC;`,
      },
      {
        id: 'p06-q35',
        index: 9,
        title: '3.5. Món ăn được gọi bởi cả 3 khách hàng chi tiêu cao nhất',
        prompt: 'Liệt kê các món ăn (MaMon, TenMon) không bao gồm “Tra dao cam sa”, được gọi bởi cả 3 khách hàng có tổng tiền hóa đơn đã thanh toán cao nhất.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH Top3KH AS (
  SELECT TOP 3 MaKH
  FROM HOADON
  WHERE TrangThai = 'Da thanh toan'
  GROUP BY MaKH
  ORDER BY SUM(TongTien) DESC
)
SELECT M.MaMon, M.TenMon
FROM MONAN M
WHERE M.TenMon <> 'Tra dao cam sa'
  AND NOT EXISTS (
    SELECT * FROM Top3KH K
    WHERE NOT EXISTS (
      SELECT * FROM HOADON HD
      JOIN CT_HOADON CT ON HD.MaHD = CT.MaHD
      WHERE HD.MaKH = K.MaKH AND HD.TrangThai = 'Da thanh toan' AND CT.MaMon = M.MaMon
    )
  );`,
      },
    ],
  },

  // ĐỀ ÔN 07 - QLKHOAHOC
  {
    id: 'prac-de-07',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 07 - Quản lý Trung tâm Đào tạo (QLKHOAHOC)',
    code: 'Đề Ôn 07',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLKHOAHOC',
    schemaLabel: 'QLKHOAHOC-On07',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Trung tâm Đào tạo” (QLKHOAHOC) gồm các quan hệ sau:',
    tables: [
      {
        name: 'GIANGVIEN',
        description: 'Tân từ: Lưu trữ Giảng viên (Mã GV, Họ tên, Học vị, Chuyên ngành, Email).',
        columns: [
          { name: 'MaGV', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'HocVi', type: 'varchar(20)' },
          { name: 'ChuyenNganh', type: 'varchar(50)' },
          { name: 'Email', type: 'varchar(50)' },
        ],
      },
      {
        name: 'HOCVIEN',
        description: 'Tân từ: Lưu trữ Học viên (Mã HV, Họ tên, Ngày sinh, Số ĐT, Trình độ).',
        columns: [
          { name: 'MaHV', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'NgaySinh', type: 'smalldatetime' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'TrinhDo', type: 'varchar(30)' },
        ],
      },
      {
        name: 'KHOAHOC',
        description: 'Tân từ: Lưu trữ Khóa học (Mã KH, Tên khóa học, Cấp độ, Học phí).',
        columns: [
          { name: 'MaKH', type: 'char(5)', pk: true },
          { name: 'TenKH', type: 'varchar(100)' },
          { name: 'CapDo', type: 'varchar(20)' },
          { name: 'HocPhi', type: 'money' },
        ],
      },
      {
        name: 'LOPHOC',
        description: 'Tân từ: Lưu trữ Lớp học mở (Mã lớp, Mã KH, Mã GV, Ngày khai giảng, Ngày kết thúc, Sĩ số tối đa).',
        columns: [
          { name: 'MaLop', type: 'char(5)', pk: true },
          { name: 'MaKH', type: 'char(5)', fk: 'KHOAHOC(MaKH)' },
          { name: 'MaGV', type: 'char(5)', fk: 'GIANGVIEN(MaGV)' },
          { name: 'NgayKhaiGiang', type: 'smalldatetime' },
          { name: 'NgayKetThuc', type: 'smalldatetime' },
          { name: 'SiSoToiDa', type: 'int' },
        ],
      },
      {
        name: 'DANGKY',
        description: 'Tân từ: Học viên đăng ký lớp học (Mã lớp, Mã HV, Ngày đăng ký, Điểm tổng kết, Trạng thái).',
        columns: [
          { name: 'MaLop', type: 'char(5)', pk: true, fk: 'LOPHOC(MaLop)' },
          { name: 'MaHV', type: 'char(5)', pk: true, fk: 'HOCVIEN(MaHV)' },
          { name: 'NgayDK', type: 'smalldatetime' },
          { name: 'DiemTK', type: 'float' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'HOCPHI',
        description: 'Tân từ: Thu học phí (Mã biên lai, Mã lớp, Mã HV, Số tiền, Hình thức, Ngày đóng).',
        columns: [
          { name: 'MaBL', type: 'char(5)', pk: true },
          { name: 'MaLop', type: 'char(5)', fk: 'LOPHOC(MaLop)' },
          { name: 'MaHV', type: 'char(5)', fk: 'HOCVIEN(MaHV)' },
          { name: 'SoTien', type: 'money' },
          { name: 'HinhThuc', type: 'varchar(20)' },
          { name: 'NgayDong', type: 'smalldatetime' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE GIANGVIEN (MaGV TEXT PRIMARY KEY, HoTen TEXT, HocVi TEXT, ChuyenNganh TEXT, Email TEXT);
      CREATE TABLE HOCVIEN (MaHV TEXT PRIMARY KEY, HoTen TEXT, NgaySinh TEXT, SoDT TEXT, TrinhDo TEXT);
      CREATE TABLE KHOAHOC (MaKH TEXT PRIMARY KEY, TenKH TEXT, CapDo TEXT, HocPhi REAL);
      CREATE TABLE LOPHOC (MaLop TEXT PRIMARY KEY, MaKH TEXT REFERENCES KHOAHOC(MaKH), MaGV TEXT REFERENCES GIANGVIEN(MaGV), NgayKhaiGiang TEXT, NgayKetThuc TEXT, SiSoToiDa INTEGER);
      CREATE TABLE DANGKY (MaLop TEXT REFERENCES LOPHOC(MaLop), MaHV TEXT REFERENCES HOCVIEN(MaHV), NgayDK TEXT, DiemTK REAL, TrangThai TEXT, PRIMARY KEY (MaLop, MaHV));
      CREATE TABLE HOCPHI (MaBL TEXT PRIMARY KEY, MaLop TEXT REFERENCES LOPHOC(MaLop), MaHV TEXT REFERENCES HOCVIEN(MaHV), SoTien REAL, HinhThuc TEXT, NgayDong TEXT);
    `,
    seedSql: `
      INSERT INTO GIANGVIEN VALUES
      ('GV001','ThS Nguyen Minh Khoi','Thac si','Co so du lieu','khoi@edu.vn'),
      ('GV002','TS Tran Bao Chau','Tien si','Tri tue nhan tao','chau@edu.vn'),
      ('GV003','ThS Le Quoc Viet','Thac si','Lap trinh Web','viet@edu.vn');

      INSERT INTO HOCVIEN VALUES
      ('HV001','Nguyen Anh Khoa','2004-03-10','0901112233','Sinh vien'),
      ('HV002','Tran Thao Vy','2003-07-15','0902223344','Sinh vien'),
      ('HV003','Le Minh Tri','2001-11-20','0903334455','Di lam'),
      ('HV004','Pham Hoang Yen','2005-01-05','0904445566','Sinh vien');

      INSERT INTO KHOAHOC VALUES
      ('KH001','SQL Server Thuc chien','Nang cao',3500000),
      ('KH002','Python Data Science','Nang cao',4800000),
      ('KH003','ReactJS Fullstack','Co ban',3200000),
      ('KH004','Git & Linux Co ban','Co ban',1500000);

      INSERT INTO LOPHOC VALUES
      ('L0001','KH001','GV001','2025-01-15','2025-03-15',30),
      ('L0002','KH002','GV002','2025-02-01','2025-04-30',25),
      ('L0003','KH003','GV003','2025-03-10','2025-05-20',35),
      ('L0004','KH004','GV001','2025-04-05','2025-05-05',40);

      INSERT INTO DANGKY VALUES
      ('L0001','HV001','2025-01-05',9.0,'Da hoan thanh'),
      ('L0001','HV002','2025-01-08',8.5,'Da hoan thanh'),
      ('L0001','HV003','2025-01-10',8.0,'Da hoan thanh'),
      ('L0002','HV001','2025-01-20',8.8,'Da hoan thanh'),
      ('L0002','HV002','2025-01-25',9.2,'Da hoan thanh'),
      ('L0003','HV002','2025-03-01',8.0,'Da hoan thanh'),
      ('L0003','HV004','2025-03-02',7.5,'Dang hoc'),
      ('L0004','HV001','2025-03-25',9.5,'Da hoan thanh');

      INSERT INTO HOCPHI VALUES
      ('BL001','L0001','HV001',3500000,'Chuyen khoan','2025-01-05'),
      ('BL002','L0001','HV002',3500000,'Chuyen khoan','2025-01-08'),
      ('BL003','L0001','HV003',3500000,'Tien mat','2025-01-10'),
      ('BL004','L0002','HV001',4800000,'Chuyen khoan','2025-01-20'),
      ('BL005','L0002','HV002',4800000,'Chuyen khoan','2025-01-25'),
      ('BL006','L0003','HV002',3200000,'Tien mat','2025-03-01'),
      ('BL007','L0004','HV001',1500000,'Chuyen khoan','2025-03-25');
    `,
    questions: [
      {
        id: 'p07-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLKHOAHOC',
        prompt: 'Tạo cơ sở dữ liệu tên “QLKHOAHOC” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['GIANGVIEN', 'HOCVIEN', 'KHOAHOC', 'LOPHOC', 'DANGKY', 'HOCPHI'],
        referenceSql: `CREATE TABLE GIANGVIEN (MaGV CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), HocVi VARCHAR(20), ChuyenNganh VARCHAR(50), Email VARCHAR(50));
CREATE TABLE HOCVIEN (MaHV CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), NgaySinh SMALLDATETIME, SoDT VARCHAR(15), TrinhDo VARCHAR(30));
CREATE TABLE KHOAHOC (MaKH CHAR(5) PRIMARY KEY, TenKH VARCHAR(100), CapDo VARCHAR(20), HocPhi MONEY);
CREATE TABLE LOPHOC (MaLop CHAR(5) PRIMARY KEY, MaKH CHAR(5) REFERENCES KHOAHOC(MaKH), MaGV CHAR(5) REFERENCES GIANGVIEN(MaGV), NgayKhaiGiang SMALLDATETIME, NgayKetThuc SMALLDATETIME, SiSoToiDa INT);
CREATE TABLE DANGKY (MaLop CHAR(5) REFERENCES LOPHOC(MaLop), MaHV CHAR(5) REFERENCES HOCVIEN(MaHV), NgayDK SMALLDATETIME, DiemTK FLOAT, TrangThai VARCHAR(20), PRIMARY KEY (MaLop, MaHV));
CREATE TABLE HOCPHI (MaBL CHAR(5) PRIMARY KEY, MaLop CHAR(5) REFERENCES LOPHOC(MaLop), MaHV CHAR(5) REFERENCES HOCVIEN(MaHV), SoTien MONEY, HinhThuc VARCHAR(20), NgayDong SMALLDATETIME);`,
      },
      {
        id: 'p07-q21',
        index: 2,
        title: '2.1. Ràng buộc học phí khóa Nâng cao',
        prompt: 'Đối với các khóa học cấp độ “Nâng cao”, học phí phải lớn hơn hoặc bằng 3.000.000 đồng.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'KHOAHOC', 'HocPhi'],
        referenceSql: `ALTER TABLE KHOAHOC ADD CONSTRAINT CK_KH_HOCPHI CHECK (CapDo <> 'Nang cao' OR HocPhi >= 3000000);`,
      },
      {
        id: 'p07-q22',
        index: 3,
        title: '2.2. Ràng buộc ngày khai giảng < ngày kết thúc',
        prompt: 'Ngày khai giảng lớp học phải nhỏ hơn ngày kết thúc lớp học.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'LOPHOC', 'NgayKhaiGiang', 'NgayKetThuc'],
        referenceSql: `ALTER TABLE LOPHOC ADD CONSTRAINT CK_LH_NGAY CHECK (NgayKhaiGiang < NgayKetThuc);`,
      },
      {
        id: 'p07-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra ngày đăng ký <= ngày khai giảng',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng DANGKY. Nếu ngày đăng ký (NgayDK) lớn hơn ngày khai giảng (NgayKhaiGiang) của lớp học tương ứng thì báo lỗi và hủy giao dịch.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'DANGKY', 'NgayDK', 'NgayKhaiGiang'],
        referenceSql: `CREATE TRIGGER TRG_DK_NGAY
ON DANGKY
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT * FROM inserted i
    JOIN LOPHOC l ON i.MaLop = l.MaLop
    WHERE i.NgayDK > l.NgayKhaiGiang
  )
  BEGIN
    RAISERROR('NgayDK phai <= NgayKhaiGiang!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p07-q31',
        index: 5,
        title: '3.1. Khóa học cấp độ Nâng cao khai giảng quý I/2025',
        prompt: 'Liệt kê các khóa học (MaKH, TenKH) cấp độ “Nâng cao” có lớp khai giảng trong quý I năm 2025 và có học viên đạt trạng thái “Đã hoàn thành”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT KH.MaKH, KH.TenKH
FROM KHOAHOC KH
JOIN LOPHOC LH ON KH.MaKH = LH.MaKH
JOIN DANGKY DK ON LH.MaLop = DK.MaLop
WHERE KH.CapDo = 'Nang cao'
  AND YEAR(LH.NgayKhaiGiang) = 2025
  AND DATEPART(QUARTER, LH.NgayKhaiGiang) = 1
  AND DK.TrangThai = 'Da hoan thanh';`,
      },
      {
        id: 'p07-q32',
        index: 6,
        title: '3.2. Số học viên hoàn thành theo từng khóa học năm 2025',
        prompt: 'Thống kê số lượt học viên có trạng thái “Đã hoàn thành” của từng khóa học trong năm 2025. Thông tin hiển thị: MaKH, TenKH, SoHocVien. Sắp xếp giảm dần theo SoHocVien.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT KH.MaKH, KH.TenKH, COUNT(DK.MaHV) AS SoHocVien
FROM KHOAHOC KH
LEFT JOIN LOPHOC LH ON KH.MaKH = LH.MaKH AND YEAR(LH.NgayKhaiGiang) = 2025
LEFT JOIN DANGKY DK ON LH.MaLop = DK.MaLop AND DK.TrangThai = 'Da hoan thanh'
GROUP BY KH.MaKH, KH.TenKH
ORDER BY SoHocVien DESC;`,
      },
      {
        id: 'p07-q33',
        index: 7,
        title: '3.3. Học viên học SQL Server Thuc chien nhưng chưa học ReactJS',
        prompt: 'Tìm các học viên (MaHV, HoTen) đã đăng ký khóa học “SQL Server Thuc chien” nhưng chưa đăng ký khóa học “ReactJS Fullstack”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT HV.MaHV, HV.HoTen
FROM HOCVIEN HV
JOIN DANGKY DK ON HV.MaHV = DK.MaHV
JOIN LOPHOC LH ON DK.MaLop = LH.MaLop
JOIN KHOAHOC KH ON LH.MaKH = KH.MaKH
WHERE KH.TenKH = 'SQL Server Thuc chien'
EXCEPT
SELECT HV.MaHV, HV.HoTen
FROM HOCVIEN HV
JOIN DANGKY DK ON HV.MaHV = DK.MaHV
JOIN LOPHOC LH ON DK.MaLop = LH.MaLop
JOIN KHOAHOC KH ON LH.MaKH = KH.MaKH
WHERE KH.TenKH = 'ReactJS Fullstack';`,
      },
      {
        id: 'p07-q34',
        index: 8,
        title: '3.4. Lớp đông học viên nhất có học viên điểm tổng kết cao nhất',
        prompt: 'Trong các lớp học có số học viên đăng ký nhiều nhất năm 2025, tìm học viên có điểm tổng kết (DiemTK) cao nhất. Hiển thị: MaLop, MaHV, HoTen, DiemTK.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH TopLop AS (
  SELECT TOP 1 WITH TIES LH.MaLop
  FROM LOPHOC LH
  JOIN DANGKY DK ON LH.MaLop = DK.MaLop
  WHERE YEAR(LH.NgayKhaiGiang) = 2025
  GROUP BY LH.MaLop
  ORDER BY COUNT(DK.MaHV) DESC
)
SELECT TOP 1 WITH TIES TL.MaLop, HV.MaHV, HV.HoTen, DK.DiemTK
FROM TopLop TL
JOIN DANGKY DK ON TL.MaLop = DK.MaLop
JOIN HOCVIEN HV ON DK.MaHV = HV.MaHV
ORDER BY DK.DiemTK DESC;`,
      },
      {
        id: 'p07-q35',
        index: 9,
        title: '3.5. Học viên đã hoàn thành tất cả các khóa học cấp độ Nâng cao',
        prompt: 'Liệt kê các học viên (MaHV, HoTen) đã đăng ký và đạt trạng thái “Đã hoàn thành” cho tất cả các khóa học có cấp độ “Nâng cao”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT HV.MaHV, HV.HoTen
FROM HOCVIEN HV
WHERE NOT EXISTS (
  SELECT * FROM KHOAHOC KH
  WHERE KH.CapDo = 'Nang cao'
    AND NOT EXISTS (
      SELECT * FROM LOPHOC LH
      JOIN DANGKY DK ON LH.MaLop = DK.MaLop
      WHERE LH.MaKH = KH.MaKH
        AND DK.MaHV = HV.MaHV
        AND DK.TrangThai = 'Da hoan thanh'
    )
);`,
      },
    ],
  },

  // ĐỀ ÔN 08 - QLGIAOHANG
  {
    id: 'prac-de-08',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 08 - Quản lý Vận chuyển & Giao hàng (QLGIAOHANG)',
    code: 'Đề Ôn 08',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLGIAOHANG',
    schemaLabel: 'QLGIAOHANG-On08',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Vận chuyển & Giao hàng” (QLGIAOHANG) gồm các quan hệ sau:',
    tables: [
      {
        name: 'KHACHHANG',
        description: 'Tân từ: Lưu trữ Khách gửi (Mã KH, Họ tên, Số ĐT, Địa chỉ).',
        columns: [
          { name: 'MaKH', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'DiaChi', type: 'varchar(150)' },
        ],
      },
      {
        name: 'SHIPPER',
        description: 'Tân từ: Lưu trữ Tài xế giao hàng (Mã SP, Họ tên, Số ĐT, Khu vực phụ trách, Đánh giá).',
        columns: [
          { name: 'MaSP', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'KhuVuc', type: 'varchar(50)' },
          { name: 'DanhGia', type: 'float' },
        ],
      },
      {
        name: 'KHO',
        description: 'Tân từ: Lưu trữ Kho trung chuyển (Mã kho, Tên kho, Thành phố).',
        columns: [
          { name: 'MaKho', type: 'char(5)', pk: true },
          { name: 'TenKho', type: 'varchar(50)' },
          { name: 'ThanhPho', type: 'varchar(50)' },
        ],
      },
      {
        name: 'DONHANG',
        description: 'Tân từ: Lưu trữ Đơn giao hàng (Mã đơn, Mã KH, Mã SP, Loại dịch vụ, Ngày tạo, Phí ship, Trạng thái).',
        columns: [
          { name: 'MaDon', type: 'char(5)', pk: true },
          { name: 'MaKH', type: 'char(5)', fk: 'KHACHHANG(MaKH)' },
          { name: 'MaSP', type: 'char(5)', fk: 'SHIPPER(MaSP)' },
          { name: 'LoaiDichVu', type: 'varchar(30)' },
          { name: 'NgayTao', type: 'smalldatetime' },
          { name: 'PhiShip', type: 'money' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'CT_DONHANG',
        description: 'Tân từ: Chi tiết kiện hàng trong đơn (Mã đơn, Tên hàng, Trọng lượng kg, Giá trị khai báo).',
        columns: [
          { name: 'MaDon', type: 'char(5)', pk: true, fk: 'DONHANG(MaDon)' },
          { name: 'TenHang', type: 'varchar(50)', pk: true },
          { name: 'TrongLuong', type: 'float' },
          { name: 'GiaTri', type: 'money' },
        ],
      },
      {
        name: 'LICHSUGIAO',
        description: 'Tân từ: Nhật ký trung chuyển qua kho (Mã đơn, Mã kho, Thời gian đến, Ghi chú).',
        columns: [
          { name: 'MaDon', type: 'char(5)', pk: true, fk: 'DONHANG(MaDon)' },
          { name: 'MaKho', type: 'char(5)', pk: true, fk: 'KHO(MaKho)' },
          { name: 'ThoiGianDen', type: 'smalldatetime' },
          { name: 'GhiChu', type: 'varchar(100)' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE KHACHHANG (MaKH TEXT PRIMARY KEY, HoTen TEXT, SoDT TEXT, DiaChi TEXT);
      CREATE TABLE SHIPPER (MaSP TEXT PRIMARY KEY, HoTen TEXT, SoDT TEXT, KhuVuc TEXT, DanhGia REAL);
      CREATE TABLE KHO (MaKho TEXT PRIMARY KEY, TenKho TEXT, ThanhPho TEXT);
      CREATE TABLE DONHANG (MaDon TEXT PRIMARY KEY, MaKH TEXT REFERENCES KHACHHANG(MaKH), MaSP TEXT REFERENCES SHIPPER(MaSP), LoaiDichVu TEXT, NgayTao TEXT, PhiShip REAL, TrangThai TEXT);
      CREATE TABLE CT_DONHANG (MaDon TEXT REFERENCES DONHANG(MaDon), TenHang TEXT, TrongLuong REAL, GiaTri REAL, PRIMARY KEY (MaDon, TenHang));
      CREATE TABLE LICHSUGIAO (MaDon TEXT REFERENCES DONHANG(MaDon), MaKho TEXT REFERENCES KHO(MaKho), ThoiGianDen TEXT, GhiChu TEXT, PRIMARY KEY (MaDon, MaKho));
    `,
    seedSql: `
      INSERT INTO KHACHHANG VALUES
      ('KH001','Shop Minh Anh','0901112233','Quan 1, TP HCM'),
      ('KH002','Shop Hoang Long','0902223344','Thu Duc, TP HCM'),
      ('KH003','Shop Thao Nguyen','0903334455','Quan 7, TP HCM');

      INSERT INTO SHIPPER VALUES
      ('SP001','Nguyen Van Tai','0911112222','TP HCM',4.9),
      ('SP002','Tran Quoc Hung','0922223333','TP HCM',4.7),
      ('SP003','Le Minh Dung','0933334444','Ha Noi',4.8);

      INSERT INTO KHO VALUES
      ('K0001','Kho Tan Binh','TP HCM'),
      ('K0002','Kho Binh Duong','Binh Duong'),
      ('K0003','Kho Gia Lam','Ha Noi');

      INSERT INTO DONHANG VALUES
      ('DH001','KH001','SP001','Hoa toc','2025-01-10',45000,'Da giao'),
      ('DH002','KH002','SP001','Hoa toc','2025-02-12',55000,'Da giao'),
      ('DH003','KH003','SP002','Tieu chuan','2025-03-05',30000,'Da giao'),
      ('DH004','KH001','SP002','Hoa toc','2025-04-15',65000,'Da giao'),
      ('DH005','KH002','SP003','Tieu chuan','2025-05-01',35000,'Dang giao');

      INSERT INTO CT_DONHANG VALUES
      ('DH001','Laptop',2.2,18000000),('DH001','Chuot khong day',0.3,500000),
      ('DH002','Ban phim co',1.1,2200000),
      ('DH003','Sach giao khoa',1.5,350000),
      ('DH004','Tai nghe',0.4,1500000),
      ('DH005','Ao khoac',0.8,450000);

      INSERT INTO LICHSUGIAO VALUES
      ('DH001','K0001','2025-01-10','Nhap kho'),
      ('DH001','K0002','2025-01-11','Trung chuyen'),
      ('DH002','K0001','2025-02-12','Nhap kho'),
      ('DH003','K0001','2025-03-05','Nhap kho'),
      ('DH003','K0003','2025-03-07','Den Ha Noi'),
      ('DH004','K0001','2025-04-15','Nhap kho'),
      ('DH004','K0002','2025-04-15','Trung chuyen'),
      ('DH005','K0001','2025-05-01','Nhap kho');
    `,
    questions: [
      {
        id: 'p08-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLGIAOHANG',
        prompt: 'Tạo cơ sở dữ liệu tên “QLGIAOHANG” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['KHACHHANG', 'SHIPPER', 'KHO', 'DONHANG', 'CT_DONHANG', 'LICHSUGIAO'],
        referenceSql: `CREATE TABLE KHACHHANG (MaKH CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), SoDT VARCHAR(15), DiaChi VARCHAR(150));
CREATE TABLE SHIPPER (MaSP CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), SoDT VARCHAR(15), KhuVuc VARCHAR(50), DanhGia FLOAT);
CREATE TABLE KHO (MaKho CHAR(5) PRIMARY KEY, TenKho VARCHAR(50), ThanhPho VARCHAR(50));
CREATE TABLE DONHANG (MaDon CHAR(5) PRIMARY KEY, MaKH CHAR(5) REFERENCES KHACHHANG(MaKH), MaSP CHAR(5) REFERENCES SHIPPER(MaSP), LoaiDichVu VARCHAR(30), NgayTao SMALLDATETIME, PhiShip MONEY, TrangThai VARCHAR(20));
CREATE TABLE CT_DONHANG (MaDon CHAR(5) REFERENCES DONHANG(MaDon), TenHang VARCHAR(50), TrongLuong FLOAT, GiaTri MONEY, PRIMARY KEY (MaDon, TenHang));
CREATE TABLE LICHSUGIAO (MaDon CHAR(5) REFERENCES DONHANG(MaDon), MaKho CHAR(5) REFERENCES KHO(MaKho), ThoiGianDen SMALLDATETIME, GhiChu VARCHAR(100), PRIMARY KEY (MaDon, MaKho));`,
      },
      {
        id: 'p08-q21',
        index: 2,
        title: '2.1. Ràng buộc phí ship đơn Hỏa tốc',
        prompt: 'Đối với đơn hàng sử dụng dịch vụ “Hoa toc”, phí ship phải lớn hơn hoặc bằng 30.000 đồng.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'DONHANG', 'PhiShip'],
        referenceSql: `ALTER TABLE DONHANG ADD CONSTRAINT CK_DH_HOATOC CHECK (LoaiDichVu <> 'Hoa toc' OR PhiShip >= 30000);`,
      },
      {
        id: 'p08-q22',
        index: 3,
        title: '2.2. Ràng buộc điểm đánh giá shipper',
        prompt: 'Điểm đánh giá (DanhGia) của shipper phải nằm trong khoảng từ 1 đến 5.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'SHIPPER', 'DanhGia'],
        referenceSql: `ALTER TABLE SHIPPER ADD CONSTRAINT CK_SP_DANHGIA CHECK (DanhGia BETWEEN 1 AND 5);`,
      },
      {
        id: 'p08-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra thời gian đến kho >= ngày tạo đơn',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng LICHSUGIAO. Nếu thời gian đến kho (ThoiGianDen) nhỏ hơn ngày tạo (NgayTao) của đơn hàng tương ứng thì báo lỗi và hủy thao tác.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'LICHSUGIAO', 'ThoiGianDen', 'NgayTao'],
        referenceSql: `CREATE TRIGGER TRG_LSG_THOIGIAN
ON LICHSUGIAO
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT * FROM inserted i
    JOIN DONHANG d ON i.MaDon = d.MaDon
    WHERE i.ThoiGianDen < d.NgayTao
  )
  BEGIN
    RAISERROR('ThoiGianDen phai >= NgayTao!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p08-q31',
        index: 5,
        title: '3.1. Shipper giao đơn Hỏa tốc trong quý I/2025',
        prompt: 'Liệt kê các shipper (MaSP, HoTen) đã giao thành công (“Đã giao”) các đơn hàng dịch vụ “Hỏa tốc” trong quý I năm 2025.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT S.MaSP, S.HoTen
FROM SHIPPER S
JOIN DONHANG DH ON S.MaSP = DH.MaSP
WHERE DH.TrangThai = 'Da giao'
  AND DH.LoaiDichVu = 'Hoa toc'
  AND YEAR(DH.NgayTao) = 2025
  AND DATEPART(QUARTER, DH.NgayTao) = 1;`,
      },
      {
        id: 'p08-q32',
        index: 6,
        title: '3.2. Số đơn đã giao của từng shipper năm 2025',
        prompt: 'Thống kê số lượng đơn hàng có trạng thái “Đã giao” của mỗi shipper trong năm 2025. Thông tin hiển thị: MaSP, HoTen, SoDonGiao. Sắp xếp giảm dần theo SoDonGiao.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT S.MaSP, S.HoTen, COUNT(DH.MaDon) AS SoDonGiao
FROM SHIPPER S
LEFT JOIN DONHANG DH ON S.MaSP = DH.MaSP
  AND DH.TrangThai = 'Da giao'
  AND YEAR(DH.NgayTao) = 2025
GROUP BY S.MaSP, S.HoTen
ORDER BY SoDonGiao DESC;`,
      },
      {
        id: 'p08-q33',
        index: 7,
        title: '3.3. Đơn hàng qua Kho Tân Bình nhưng không qua Kho Gia Lâm',
        prompt: 'Tìm các đơn hàng (MaDon) đã đi qua kho “Kho Tan Binh” nhưng không đi qua kho “Kho Gia Lam”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT LS.MaDon
FROM LICHSUGIAO LS
JOIN KHO K ON LS.MaKho = K.MaKho
WHERE K.TenKho = 'Kho Tan Binh'
EXCEPT
SELECT LS.MaDon
FROM LICHSUGIAO LS
JOIN KHO K ON LS.MaKho = K.MaKho
WHERE K.TenKho = 'Kho Gia Lam';`,
      },
      {
        id: 'p08-q34',
        index: 8,
        title: '3.4. Shipper giao nhiều đơn nhất có đơn phí ship cao nhất',
        prompt: 'Trong các shipper có tổng số đơn đã giao nhiều nhất năm 2025, tìm đơn hàng có phí ship cao nhất mà shipper đó đã giao. Hiển thị: MaSP, HoTen, MaDon, PhiShip.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH TopSP AS (
  SELECT TOP 1 WITH TIES S.MaSP, S.HoTen
  FROM SHIPPER S
  JOIN DONHANG DH ON S.MaSP = DH.MaSP
  WHERE DH.TrangThai = 'Da giao' AND YEAR(DH.NgayTao) = 2025
  GROUP BY S.MaSP, S.HoTen
  ORDER BY COUNT(DH.MaDon) DESC
)
SELECT TOP 1 WITH TIES T.MaSP, T.HoTen, DH.MaDon, DH.PhiShip
FROM TopSP T
JOIN DONHANG DH ON T.MaSP = DH.MaSP
WHERE DH.TrangThai = 'Da giao' AND YEAR(DH.NgayTao) = 2025
ORDER BY DH.PhiShip DESC;`,
      },
      {
        id: 'p08-q35',
        index: 9,
        title: '3.5. Kho trung chuyển phục vụ tất cả đơn Hỏa tốc đã giao',
        prompt: 'Liệt kê các kho (MaKho, TenKho) không nằm ở thành phố “Ha Noi”, đã tiếp nhận tất cả các đơn hàng dịch vụ “Hỏa tốc” có trạng thái “Đã giao”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT K.MaKho, K.TenKho
FROM KHO K
WHERE K.ThanhPho <> 'Ha Noi'
  AND NOT EXISTS (
    SELECT * FROM DONHANG DH
    WHERE DH.LoaiDichVu = 'Hoa toc' AND DH.TrangThai = 'Da giao'
      AND NOT EXISTS (
        SELECT * FROM LICHSUGIAO LS
        WHERE LS.MaDon = DH.MaDon AND LS.MaKho = K.MaKho
      )
  );`,
      },
    ],
  },

  // ĐỀ ÔN 09 - QLCONCERT
  {
    id: 'prac-de-09',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 09 - Quản lý Bán vé Sự kiện & Concert (QLCONCERT)',
    code: 'Đề Ôn 09',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLCONCERT',
    schemaLabel: 'QLCONCERT-On09',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Bán vé Sự kiện & Concert” (QLCONCERT) gồm các quan hệ sau:',
    tables: [
      {
        name: 'SUKIEN',
        description: 'Tân từ: Lưu trữ Sự kiện (Mã SK, Tên sự kiện, Địa điểm, Ngày tổ chức, Trạng thái).',
        columns: [
          { name: 'MaSK', type: 'char(5)', pk: true },
          { name: 'TenSK', type: 'varchar(100)' },
          { name: 'DiaDiem', type: 'varchar(100)' },
          { name: 'NgayToChuc', type: 'smalldatetime' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'KHUVUC',
        description: 'Tân từ: Các hạng vé / khu vực chỗ ngồi của sự kiện (Mã KV, Mã SK, Tên khu vực, Giá vé, Số lượng vé).',
        columns: [
          { name: 'MaKV', type: 'char(5)', pk: true },
          { name: 'MaSK', type: 'char(5)', fk: 'SUKIEN(MaSK)' },
          { name: 'TenKV', type: 'varchar(50)' },
          { name: 'GiaVe', type: 'money' },
          { name: 'SoLuongVe', type: 'int' },
        ],
      },
      {
        name: 'KHACHHANG',
        description: 'Tân từ: Lưu trữ Khách hàng mua vé (Mã KH, Họ tên, Email, Số ĐT).',
        columns: [
          { name: 'MaKH', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'Email', type: 'varchar(50)' },
          { name: 'SoDT', type: 'varchar(15)' },
        ],
      },
      {
        name: 'DONVE',
        description: 'Tân từ: Lưu trữ Đơn đặt vé (Mã đơn, Mã KH, Ngày đặt, Tổng tiền, Trạng thái).',
        columns: [
          { name: 'MaDon', type: 'char(5)', pk: true },
          { name: 'MaKH', type: 'char(5)', fk: 'KHACHHANG(MaKH)' },
          { name: 'NgayDat', type: 'smalldatetime' },
          { name: 'TongTien', type: 'money' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'CT_DONVE',
        description: 'Tân từ: Chi tiết đơn vé theo khu vực (Mã đơn, Mã KV, Số lượng, Thành tiền).',
        columns: [
          { name: 'MaDon', type: 'char(5)', pk: true, fk: 'DONVE(MaDon)' },
          { name: 'MaKV', type: 'char(5)', pk: true, fk: 'KHUVUC(MaKV)' },
          { name: 'SoLuong', type: 'int' },
          { name: 'ThanhTien', type: 'money' },
        ],
      },
      {
        name: 'THANHTOAN',
        description: 'Tân từ: Thanh toán đơn vé (Mã TT, Mã đơn, Phương thức, Số tiền, Ngày thanh toán).',
        columns: [
          { name: 'MaTT', type: 'char(5)', pk: true },
          { name: 'MaDon', type: 'char(5)', fk: 'DONVE(MaDon)' },
          { name: 'PhuongThuc', type: 'varchar(20)' },
          { name: 'SoTien', type: 'money' },
          { name: 'NgayTT', type: 'smalldatetime' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE SUKIEN (MaSK TEXT PRIMARY KEY, TenSK TEXT, DiaDiem TEXT, NgayToChuc TEXT, TrangThai TEXT);
      CREATE TABLE KHUVUC (MaKV TEXT PRIMARY KEY, MaSK TEXT REFERENCES SUKIEN(MaSK), TenKV TEXT, GiaVe REAL, SoLuongVe INTEGER);
      CREATE TABLE KHACHHANG (MaKH TEXT PRIMARY KEY, HoTen TEXT, Email TEXT, SoDT TEXT);
      CREATE TABLE DONVE (MaDon TEXT PRIMARY KEY, MaKH TEXT REFERENCES KHACHHANG(MaKH), NgayDat TEXT, TongTien REAL, TrangThai TEXT);
      CREATE TABLE CT_DONVE (MaDon TEXT REFERENCES DONVE(MaDon), MaKV TEXT REFERENCES KHUVUC(MaKV), SoLuong INTEGER, ThanhTien REAL, PRIMARY KEY (MaDon, MaKV));
      CREATE TABLE THANHTOAN (MaTT TEXT PRIMARY KEY, MaDon TEXT REFERENCES DONVE(MaDon), PhuongThuc TEXT, SoTien REAL, NgayTT TEXT);
    `,
    seedSql: `
      INSERT INTO SUKIEN VALUES
      ('SK001','Anh Trai Vuot Ngan Chong Gai','TP HCM','2025-03-22','Da ket thuc'),
      ('SK002','G-Dragon World Tour','Ha Noi','2025-06-15','Dang mo ban'),
      ('SK003','Jazz Night Saigon','TP HCM','2025-04-20','Da ket thuc');

      INSERT INTO KHUVUC VALUES
      ('KV001','SK001','VIP',3500000,500),
      ('KV002','SK001','Standing',1800000,2000),
      ('KV003','SK002','VIP',4500000,600),
      ('KV004','SK002','Standard',2000000,3000),
      ('KV005','SK003','VIP',2200000,200);

      INSERT INTO KHACHHANG VALUES
      ('KH001','Nguyen Minh Thu','thu@gmail.com','0901112233'),
      ('KH002','Tran Quoc Bao','bao@gmail.com','0902223344'),
      ('KH003','Le Hoang Lan','lan@gmail.com','0903334455'),
      ('KH004','Pham Tuan Kiet','kiet@gmail.com','0904445566');

      INSERT INTO DONVE VALUES
      ('DV001','KH001','2025-02-01',7000000,'Da thanh toan'),
      ('DV002','KH002','2025-02-10',5300000,'Da thanh toan'),
      ('DV003','KH003','2025-02-15',1800000,'Da thanh toan'),
      ('DV004','KH001','2025-05-01',9000000,'Da thanh toan'),
      ('DV005','KH002','2025-05-05',6700000,'Da thanh toan'),
      ('DV006','KH004','2025-03-30',2200000,'Da huy');

      INSERT INTO CT_DONVE VALUES
      ('DV001','KV001',2,7000000),
      ('DV002','KV001',1,3500000),('DV002','KV002',1,1800000),
      ('DV003','KV002',1,1800000),
      ('DV004','KV003',2,9000000),
      ('DV005','KV003',1,4500000),('DV005','KV005',1,2200000),
      ('DV006','KV005',1,2200000);

      INSERT INTO THANHTOAN VALUES
      ('TT001','DV001','Chuyen khoan',7000000,'2025-02-01'),
      ('TT002','DV002','Vi MoMo',5300000,'2025-02-10'),
      ('TT003','DV003','Chuyen khoan',1800000,'2025-02-15'),
      ('TT004','DV004','Chuyen khoan',9000000,'2025-05-01'),
      ('TT005','DV005','The tin dung',6700000,'2025-05-05');
    `,
    questions: [
      {
        id: 'p09-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLCONCERT',
        prompt: 'Tạo cơ sở dữ liệu tên “QLCONCERT” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['SUKIEN', 'KHUVUC', 'KHACHHANG', 'DONVE', 'CT_DONVE', 'THANHTOAN'],
        referenceSql: `CREATE TABLE SUKIEN (MaSK CHAR(5) PRIMARY KEY, TenSK VARCHAR(100), DiaDiem VARCHAR(100), NgayToChuc SMALLDATETIME, TrangThai VARCHAR(20));
CREATE TABLE KHUVUC (MaKV CHAR(5) PRIMARY KEY, MaSK CHAR(5) REFERENCES SUKIEN(MaSK), TenKV VARCHAR(50), GiaVe MONEY, SoLuongVe INT);
CREATE TABLE KHACHHANG (MaKH CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), Email VARCHAR(50), SoDT VARCHAR(15));
CREATE TABLE DONVE (MaDon CHAR(5) PRIMARY KEY, MaKH CHAR(5) REFERENCES KHACHHANG(MaKH), NgayDat SMALLDATETIME, TongTien MONEY, TrangThai VARCHAR(20));
CREATE TABLE CT_DONVE (MaDon CHAR(5) REFERENCES DONVE(MaDon), MaKV CHAR(5) REFERENCES KHUVUC(MaKV), SoLuong INT, ThanhTien MONEY, PRIMARY KEY (MaDon, MaKV));
CREATE TABLE THANHTOAN (MaTT CHAR(5) PRIMARY KEY, MaDon CHAR(5) REFERENCES DONVE(MaDon), PhuongThuc VARCHAR(20), SoTien MONEY, NgayTT SMALLDATETIME);`,
      },
      {
        id: 'p09-q21',
        index: 2,
        title: '2.1. Ràng buộc giá vé khu vực VIP',
        prompt: 'Đối với khu vực tên “VIP”, giá vé phải lớn hơn hoặc bằng 2.000.000 đồng.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'KHUVUC', 'GiaVe'],
        referenceSql: `ALTER TABLE KHUVUC ADD CONSTRAINT CK_KV_VIP CHECK (TenKV <> 'VIP' OR GiaVe >= 2000000);`,
      },
      {
        id: 'p09-q22',
        index: 3,
        title: '2.2. Ràng buộc Email khách hàng',
        prompt: 'Email của khách hàng phải chứa ký tự ‘@’ và không được rỗng.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'KHACHHANG', 'Email', '@'],
        referenceSql: `ALTER TABLE KHACHHANG ADD CONSTRAINT CK_KH_EMAIL CHECK (Email IS NOT NULL AND Email LIKE '%@%');`,
      },
      {
        id: 'p09-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra ngày đặt vé <= ngày tổ chức sự kiện',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng CT_DONVE. Nếu ngày đặt vé (NgayDat) của đơn vé lớn hơn ngày tổ chức (NgayToChuc) của sự kiện tương ứng thì báo lỗi và hủy giao dịch.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'CT_DONVE', 'NgayDat', 'NgayToChuc'],
        referenceSql: `CREATE TRIGGER TRG_CTDV_NGAY
ON CT_DONVE
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT * FROM inserted i
    JOIN DONVE d ON i.MaDon = d.MaDon
    JOIN KHUVUC kv ON i.MaKV = kv.MaKV
    JOIN SUKIEN sk ON kv.MaSK = sk.MaSK
    WHERE d.NgayDat > sk.NgayToChuc
  )
  BEGIN
    RAISERROR('NgayDat phai <= NgayToChuc!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p09-q31',
        index: 5,
        title: '3.1. Khu vực VIP có khách đặt vé quý I/2025 đã thanh toán',
        prompt: 'Liệt kê các khu vực vé (MaKV, TenKV, MaSK) thuộc loại “VIP” đã được đặt trong quý I năm 2025 ở các đơn có trạng thái “Đã thanh toán”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT KV.MaKV, KV.TenKV, KV.MaSK
FROM KHUVUC KV
JOIN CT_DONVE CT ON KV.MaKV = CT.MaKV
JOIN DONVE DV ON CT.MaDon = DV.MaDon
WHERE KV.TenKV = 'VIP'
  AND YEAR(DV.NgayDat) = 2025
  AND DATEPART(QUARTER, DV.NgayDat) = 1
  AND DV.TrangThai = 'Da thanh toan';`,
      },
      {
        id: 'p09-q32',
        index: 6,
        title: '3.2. Tổng số vé đã bán theo từng sự kiện năm 2025',
        prompt: 'Thống kê tổng số lượng vé trong các đơn “Đã thanh toán” của mỗi sự kiện trong năm 2025. Thông tin hiển thị: MaSK, TenSK, TongSoVe. Sắp xếp giảm dần theo TongSoVe.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT SK.MaSK, SK.TenSK, IFNULL(SUM(CT.SoLuong), 0) AS TongSoVe
FROM SUKIEN SK
LEFT JOIN KHUVUC KV ON SK.MaSK = KV.MaSK
LEFT JOIN CT_DONVE CT ON KV.MaKV = CT.MaKV
LEFT JOIN DONVE DV ON CT.MaDon = DV.MaDon AND DV.TrangThai = 'Da thanh toan'
WHERE YEAR(SK.NgayToChuc) = 2025
GROUP BY SK.MaSK, SK.TenSK
ORDER BY TongSoVe DESC;`,
      },
      {
        id: 'p09-q33',
        index: 7,
        title: '3.3. Khách hàng mua vé VIP nhưng không mua vé Standing ở sự kiện SK001',
        prompt: 'Tìm các khách hàng (MaKH, HoTen) đã mua vé khu vực “VIP” nhưng không mua vé khu vực “Standing” tại sự kiện có mã “SK001”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT KH.MaKH, KH.HoTen
FROM KHACHHANG KH
JOIN DONVE DV ON KH.MaKH = DV.MaKH
JOIN CT_DONVE CT ON DV.MaDon = CT.MaDon
JOIN KHUVUC KV ON CT.MaKV = KV.MaKV
WHERE KV.MaSK = 'SK001' AND KV.TenKV = 'VIP' AND DV.TrangThai = 'Da thanh toan'
EXCEPT
SELECT KH.MaKH, KH.HoTen
FROM KHACHHANG KH
JOIN DONVE DV ON KH.MaKH = DV.MaKH
JOIN CT_DONVE CT ON DV.MaDon = CT.MaDon
JOIN KHUVUC KV ON CT.MaKV = KV.MaKV
WHERE KV.MaSK = 'SK001' AND KV.TenKV = 'Standing' AND DV.TrangThai = 'Da thanh toan';`,
      },
      {
        id: 'p09-q34',
        index: 8,
        title: '3.4. Khu vực bán nhiều vé nhất có đơn đặt tổng tiền thấp nhất',
        prompt: 'Trong các khu vực có tổng số lượng vé bán ra (đã thanh toán) nhiều nhất năm 2025, tìm đơn đặt vé có tổng tiền thấp nhất đã mua khu vực đó. Hiển thị: MaKV, TenKV, MaDon, TongTien.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH TopKV AS (
  SELECT TOP 1 WITH TIES KV.MaKV, KV.TenKV
  FROM KHUVUC KV
  JOIN CT_DONVE CT ON KV.MaKV = CT.MaKV
  JOIN DONVE DV ON CT.MaDon = DV.MaDon
  WHERE DV.TrangThai = 'Da thanh toan' AND YEAR(DV.NgayDat) = 2025
  GROUP BY KV.MaKV, KV.TenKV
  ORDER BY SUM(CT.SoLuong) DESC
)
SELECT TOP 1 WITH TIES TK.MaKV, TK.TenKV, DV.MaDon, DV.TongTien
FROM TopKV TK
JOIN CT_DONVE CT ON TK.MaKV = CT.MaKV
JOIN DONVE DV ON CT.MaDon = DV.MaDon
WHERE DV.TrangThai = 'Da thanh toan'
ORDER BY DV.TongTien ASC;`,
      },
      {
        id: 'p09-q35',
        index: 9,
        title: '3.5. Khách hàng mua vé VIP cho cả 2 sự kiện đông người nhất',
        prompt: 'Liệt kê các khách hàng (MaKH, HoTen) đã mua vé (đã thanh toán) khu vực “VIP” cho cả 2 sự kiện có tổng doanh thu bán vé cao nhất.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH Top2SK AS (
  SELECT TOP 2 KV.MaSK
  FROM KHUVUC KV
  JOIN CT_DONVE CT ON KV.MaKV = CT.MaKV
  JOIN DONVE DV ON CT.MaDon = DV.MaDon
  WHERE DV.TrangThai = 'Da thanh toan'
  GROUP BY KV.MaSK
  ORDER BY SUM(CT.ThanhTien) DESC
)
SELECT KH.MaKH, KH.HoTen
FROM KHACHHANG KH
WHERE NOT EXISTS (
  SELECT * FROM Top2SK S
  WHERE NOT EXISTS (
    SELECT * FROM DONVE DV
    JOIN CT_DONVE CT ON DV.MaDon = CT.MaDon
    JOIN KHUVUC KV ON CT.MaKV = KV.MaKV
    WHERE DV.MaKH = KH.MaKH
      AND DV.TrangThai = 'Da thanh toan'
      AND KV.MaSK = S.MaSK
      AND KV.TenKV = 'VIP'
  )
);`,
      },
    ],
  },

  // ĐỀ ÔN 10 - QLXEMAY
  {
    id: 'prac-de-10',
    classId: PRACTICE_CLASS.id,
    title: 'Đề Ôn 10 - Quản lý Bảo dưỡng & Sửa chữa Xe máy (QLXEMAY)',
    code: 'Đề Ôn 10',
    type: 'exam',
    durationMinutes: 75,
    openTime: 'Luyện thi tự do',
    deadline: '75 phút',
    dbName: 'QLXEMAY',
    schemaLabel: 'QLXEMAY-On10',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý Bảo dưỡng & Sửa chữa Xe máy” (QLXEMAY) gồm các quan hệ sau:',
    tables: [
      {
        name: 'KHACHHANG',
        description: 'Tân từ: Lưu trữ Khách hàng (Mã KH, Họ tên, Số ĐT, Địa chỉ).',
        columns: [
          { name: 'MaKH', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'varchar(50)' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'DiaChi', type: 'varchar(150)' },
        ],
      },
      {
        name: 'XE',
        description: 'Tân từ: Lưu trữ Xe của khách (Biển số, Mã KH, Hãng xe, Dòng xe, Năm SX).',
        columns: [
          { name: 'BienSo', type: 'varchar(15)', pk: true },
          { name: 'MaKH', type: 'char(5)', fk: 'KHACHHANG(MaKH)' },
          { name: 'HangXe', type: 'varchar(30)' },
          { name: 'DongXe', type: 'varchar(30)' },
          { name: 'NamSX', type: 'int' },
        ],
      },
      {
        name: 'PHUTUNG',
        description: 'Tân từ: Lưu trữ Phụ tùng thay thế (Mã PT, Tên phụ tùng, Đơn giá, Tồn kho).',
        columns: [
          { name: 'MaPT', type: 'char(5)', pk: true },
          { name: 'TenPT', type: 'varchar(50)' },
          { name: 'DonGia', type: 'money' },
          { name: 'TonKho', type: 'int' },
        ],
      },
      {
        name: 'PHIEUSUACHUA',
        description: 'Tân từ: Lưu trữ Phiếu sửa chữa (Mã phiếu, Biển số, Ngày nhận, Ngày giao, Tổng tiền, Trạng thái).',
        columns: [
          { name: 'MaPhieu', type: 'char(5)', pk: true },
          { name: 'BienSo', type: 'varchar(15)', fk: 'XE(BienSo)' },
          { name: 'NgayNhan', type: 'smalldatetime' },
          { name: 'NgayGiao', type: 'smalldatetime' },
          { name: 'TongTien', type: 'money' },
          { name: 'TrangThai', type: 'varchar(20)' },
        ],
      },
      {
        name: 'CT_SUACHUA',
        description: 'Tân từ: Chi tiết phụ tùng thay thế theo phiếu (Mã phiếu, Mã PT, Số lượng, Thành tiền).',
        columns: [
          { name: 'MaPhieu', type: 'char(5)', pk: true, fk: 'PHIEUSUACHUA(MaPhieu)' },
          { name: 'MaPT', type: 'char(5)', pk: true, fk: 'PHUTUNG(MaPT)' },
          { name: 'SoLuong', type: 'int' },
          { name: 'ThanhTien', type: 'money' },
        ],
      },
      {
        name: 'THANHTOAN',
        description: 'Tân từ: Thanh toán sửa chữa (Mã TT, Mã phiếu, Số tiền, Hình thức, Ngày thanh toán).',
        columns: [
          { name: 'MaTT', type: 'char(5)', pk: true },
          { name: 'MaPhieu', type: 'char(5)', fk: 'PHIEUSUACHUA(MaPhieu)' },
          { name: 'SoTien', type: 'money' },
          { name: 'HinhThuc', type: 'varchar(20)' },
          { name: 'NgayTT', type: 'smalldatetime' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE KHACHHANG (MaKH TEXT PRIMARY KEY, HoTen TEXT, SoDT TEXT, DiaChi TEXT);
      CREATE TABLE XE (BienSo TEXT PRIMARY KEY, MaKH TEXT REFERENCES KHACHHANG(MaKH), HangXe TEXT, DongXe TEXT, NamSX INTEGER);
      CREATE TABLE PHUTUNG (MaPT TEXT PRIMARY KEY, TenPT TEXT, DonGia REAL, TonKho INTEGER);
      CREATE TABLE PHIEUSUACHUA (MaPhieu TEXT PRIMARY KEY, BienSo TEXT REFERENCES XE(BienSo), NgayNhan TEXT, NgayGiao TEXT, TongTien REAL, TrangThai TEXT);
      CREATE TABLE CT_SUACHUA (MaPhieu TEXT REFERENCES PHIEUSUACHUA(MaPhieu), MaPT TEXT REFERENCES PHUTUNG(MaPT), SoLuong INTEGER, ThanhTien REAL, PRIMARY KEY (MaPhieu, MaPT));
      CREATE TABLE THANHTOAN (MaTT TEXT PRIMARY KEY, MaPhieu TEXT REFERENCES PHIEUSUACHUA(MaPhieu), SoTien REAL, HinhThuc TEXT, NgayTT TEXT);
    `,
    seedSql: `
      INSERT INTO KHACHHANG VALUES
      ('KH001','Nguyen Van An','0901112233','Thu Duc'),
      ('KH002','Tran Thi Bich','0902223344','Binh Thanh'),
      ('KH003','Le Hoang Long','0903334455','Quan 1');

      INSERT INTO XE VALUES
      ('59X1-11111','KH001','Honda','Air Blade',2022),
      ('59X1-22222','KH002','Honda','SH 150i',2023),
      ('59X1-33333','KH003','Yamaha','Exciter',2021);

      INSERT INTO PHUTUNG VALUES
      ('PT001','Nhot tong hop',220000,50),
      ('PT002','Bo thang truoc',180000,30),
      ('PT003','Bugi Iridium',250000,20),
      ('PT004','Loc gio',120000,40);

      INSERT INTO PHIEUSUACHUA VALUES
      ('PS001','59X1-11111','2025-01-12','2025-01-12',400000,'Hoan tat'),
      ('PS002','59X1-22222','2025-02-05','2025-02-06',650000,'Hoan tat'),
      ('PS003','59X1-11111','2025-03-18','2025-03-18',340000,'Hoan tat'),
      ('PS004','59X1-33333','2025-04-02','2025-04-03',470000,'Hoan tat'),
      ('PS005','59X1-22222','2025-05-10','2025-05-10',220000,'Hoan tat');

      INSERT INTO CT_SUACHUA VALUES
      ('PS001','PT001',1,220000),('PS001','PT002',1,180000),
      ('PS002','PT001',1,220000),('PS002','PT002',1,180000),('PS002','PT003',1,250000),
      ('PS003','PT001',1,220000),('PS003','PT004',1,120000),
      ('PS004','PT001',1,220000),('PS004','PT003',1,250000),
      ('PS005','PT001',1,220000);

      INSERT INTO THANHTOAN VALUES
      ('TT001','PS001',400000,'Tien mat','2025-01-12'),
      ('TT002','PS002',650000,'Chuyen khoan','2025-02-06'),
      ('TT003','PS003',340000,'Tien mat','2025-03-18'),
      ('TT004','PS004',470000,'Chuyen khoan','2025-04-03'),
      ('TT005','PS005',220000,'Tien mat','2025-05-10');
    `,
    questions: [
      {
        id: 'p10-q1',
        index: 1,
        title: '1. Tạo cơ sở dữ liệu QLXEMAY',
        prompt: 'Tạo cơ sở dữ liệu tên “QLXEMAY” bao gồm các quan hệ như trong bảng thuộc tính trên. Khai báo khóa chính, khóa ngoại.',
        points: 3,
        category: 'ddl',
        expectedTables: ['KHACHHANG', 'XE', 'PHUTUNG', 'PHIEUSUACHUA', 'CT_SUACHUA', 'THANHTOAN'],
        referenceSql: `CREATE TABLE KHACHHANG (MaKH CHAR(5) PRIMARY KEY, HoTen VARCHAR(50), SoDT VARCHAR(15), DiaChi VARCHAR(150));
CREATE TABLE XE (BienSo VARCHAR(15) PRIMARY KEY, MaKH CHAR(5) REFERENCES KHACHHANG(MaKH), HangXe VARCHAR(30), DongXe VARCHAR(30), NamSX INT);
CREATE TABLE PHUTUNG (MaPT CHAR(5) PRIMARY KEY, TenPT VARCHAR(50), DonGia MONEY, TonKho INT);
CREATE TABLE PHIEUSUACHUA (MaPhieu CHAR(5) PRIMARY KEY, BienSo VARCHAR(15) REFERENCES XE(BienSo), NgayNhan SMALLDATETIME, NgayGiao SMALLDATETIME, TongTien MONEY, TrangThai VARCHAR(20));
CREATE TABLE CT_SUACHUA (MaPhieu CHAR(5) REFERENCES PHIEUSUACHUA(MaPhieu), MaPT CHAR(5) REFERENCES PHUTUNG(MaPT), SoLuong INT, ThanhTien MONEY, PRIMARY KEY (MaPhieu, MaPT));
CREATE TABLE THANHTOAN (MaTT CHAR(5) PRIMARY KEY, MaPhieu CHAR(5) REFERENCES PHIEUSUACHUA(MaPhieu), SoTien MONEY, HinhThuc VARCHAR(20), NgayTT SMALLDATETIME);`,
      },
      {
        id: 'p10-q21',
        index: 2,
        title: '2.1. Ràng buộc năm sản xuất xe',
        prompt: 'Năm sản xuất (NamSX) của xe phải lớn hơn hoặc bằng 2000.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'XE', 'NamSX', '2000'],
        referenceSql: `ALTER TABLE XE ADD CONSTRAINT CK_XE_NAMSX CHECK (NamSX >= 2000);`,
      },
      {
        id: 'p10-q22',
        index: 3,
        title: '2.2. Ràng buộc số điện thoại khách hàng',
        prompt: 'Số điện thoại khách hàng phải bắt đầu bằng chữ số “0”.',
        points: 0.5,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'KHACHHANG', 'SoDT'],
        referenceSql: `ALTER TABLE KHACHHANG ADD CONSTRAINT CK_KH_SODT CHECK (SoDT LIKE '0%');`,
      },
      {
        id: 'p10-q23',
        index: 4,
        title: '2.3. Trigger kiểm tra ngày giao xe >= ngày nhận xe',
        prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng PHIEUSUACHUA. Nếu ngày giao (NgayGiao) nhỏ hơn ngày nhận (NgayNhan), báo lỗi và hủy giao dịch.',
        points: 1,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'PHIEUSUACHUA', 'NgayGiao', 'NgayNhan'],
        referenceSql: `CREATE TRIGGER TRG_PSC_NGAY
ON PHIEUSUACHUA
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (SELECT * FROM inserted WHERE NgayGiao < NgayNhan)
  BEGIN
    RAISERROR('NgayGiao phai >= NgayNhan!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'p10-q31',
        index: 5,
        title: '3.1. Phụ tùng thay cho xe Honda quý I/2025',
        prompt: 'Liệt kê các phụ tùng (MaPT, TenPT) được thay cho xe hãng “Honda” trong quý I năm 2025 ở các phiếu có trạng thái “Hoàn tất”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT DISTINCT PT.MaPT, PT.TenPT
FROM PHUTUNG PT
JOIN CT_SUACHUA CT ON PT.MaPT = CT.MaPT
JOIN PHIEUSUACHUA PS ON CT.MaPhieu = PS.MaPhieu
JOIN XE X ON PS.BienSo = X.BienSo
WHERE X.HangXe = 'Honda'
  AND YEAR(PS.NgayNhan) = 2025
  AND DATEPART(QUARTER, PS.NgayNhan) = 1
  AND PS.TrangThai = 'Hoan tat';`,
      },
      {
        id: 'p10-q32',
        index: 6,
        title: '3.2. Số lần sửa chữa hoàn tất của từng xe năm 2025',
        prompt: 'Thống kê số lần sửa chữa có trạng thái “Hoàn tất” của từng xe trong năm 2025. Thông tin hiển thị: BienSo, HangXe, SoLanSua. Sắp xếp giảm dần theo SoLanSua.',
        points: 1,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT X.BienSo, X.HangXe, COUNT(PS.MaPhieu) AS SoLanSua
FROM XE X
LEFT JOIN PHIEUSUACHUA PS ON X.BienSo = PS.BienSo
  AND PS.TrangThai = 'Hoan tat'
  AND YEAR(PS.NgayNhan) = 2025
GROUP BY X.BienSo, X.HangXe
ORDER BY SoLanSua DESC;`,
      },
      {
        id: 'p10-q33',
        index: 7,
        title: '3.3. Phiếu thay Nhớt tổng hợp nhưng không thay Bugi Iridium',
        prompt: 'Tìm các phiếu sửa chữa (MaPhieu) có thay phụ tùng “Nhot tong hop” nhưng không thay “Bugi Iridium”.',
        points: 1,
        category: 'dql',
        referenceSql: `SELECT CT.MaPhieu
FROM CT_SUACHUA CT
JOIN PHUTUNG PT ON CT.MaPT = PT.MaPT
WHERE PT.TenPT = 'Nhot tong hop'
EXCEPT
SELECT CT.MaPhieu
FROM CT_SUACHUA CT
JOIN PHUTUNG PT ON CT.MaPT = PT.MaPT
WHERE PT.TenPT = 'Bugi Iridium';`,
      },
      {
        id: 'p10-q34',
        index: 8,
        title: '3.4. Phụ tùng dùng nhiều nhất trong phiếu tổng tiền cao nhất',
        prompt: 'Trong các phụ tùng có tổng số lượng thay nhiều nhất năm 2025, tìm phiếu sửa chữa có tổng tiền cao nhất đã dùng phụ tùng đó. Hiển thị: MaPT, TenPT, MaPhieu, TongTien.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH TopPT AS (
  SELECT TOP 1 WITH TIES PT.MaPT, PT.TenPT
  FROM PHUTUNG PT
  JOIN CT_SUACHUA CT ON PT.MaPT = CT.MaPT
  JOIN PHIEUSUACHUA PS ON CT.MaPhieu = PS.MaPhieu
  WHERE YEAR(PS.NgayNhan) = 2025
  GROUP BY PT.MaPT, PT.TenPT
  ORDER BY SUM(CT.SoLuong) DESC
)
SELECT TOP 1 WITH TIES TP.MaPT, TP.TenPT, PS.MaPhieu, PS.TongTien
FROM TopPT TP
JOIN CT_SUACHUA CT ON TP.MaPT = CT.MaPT
JOIN PHIEUSUACHUA PS ON CT.MaPhieu = PS.MaPhieu
ORDER BY PS.TongTien DESC;`,
      },
      {
        id: 'p10-q35',
        index: 9,
        title: '3.5. Phụ tùng được sử dụng bởi cả 3 xe có tổng chi phí sửa cao nhất',
        prompt: 'Liệt kê các phụ tùng (MaPT, TenPT) được sử dụng cho tất cả 3 xe có tổng chi phí sửa chữa cao nhất.',
        points: 1,
        category: 'dql',
        referenceSql: `WITH Top3Xe AS (
  SELECT TOP 3 BienSo
  FROM PHIEUSUACHUA
  WHERE TrangThai = 'Hoan tat'
  GROUP BY BienSo
  ORDER BY SUM(TongTien) DESC
)
SELECT PT.MaPT, PT.TenPT
FROM PHUTUNG PT
WHERE NOT EXISTS (
  SELECT * FROM Top3Xe X
  WHERE NOT EXISTS (
    SELECT * FROM PHIEUSUACHUA PS
    JOIN CT_SUACHUA CT ON PS.MaPhieu = CT.MaPhieu
    WHERE PS.BienSo = X.BienSo AND CT.MaPT = PT.MaPT
  )
);`,
      },
    ],
  },
];
