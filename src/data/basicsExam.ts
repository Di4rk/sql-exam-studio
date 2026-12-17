import type { Assignment, ClassItem } from './types';

export const BASICS_CLASS: ClassItem = {
  id: 'cls-sql-basics',
  name: 'Cơ sở dữ liệu - Bài tập nền tảng T-SQL',
  semester: 'Tự luyện cơ bản',
  instructor: 'Cộng đồng SQL Exam Studio',
  description: 'Bộ bài tập làm quen từ tạo bảng, sửa cột, ràng buộc toàn vẹn đến truy vấn tổng hợp',
};

export const BASICS_ASSIGNMENT: Assignment = {
  id: 'basics-qlcuahang',
  classId: BASICS_CLASS.id,
  title: 'Bài tập nền tảng T-SQL - Quản lý Cửa hàng (QLCUAHANG)',
  code: 'QLCUAHANG',
  type: 'homework',
  durationMinutes: 60,
  openTime: 'Luyện tập tự do',
  deadline: 'Không giới hạn',
  dbName: 'QLCUAHANG',
  schemaLabel: 'QLCUAHANG-Basics',
  allowDiacriticFold: true,
  descriptionIntro: 'Cho lược đồ CSDL “Quản lý Cửa hàng Công nghệ” (QLCUAHANG) gồm các quan hệ sau:',
  tables: [
    {
      name: 'NHACUNGCAP',
      description: 'Tân từ: Lưu trữ thông tin Nhà cung cấp (Mã NCC, Tên NCC, Quốc gia, Email).',
      columns: [
        { name: 'MaNCC', type: 'char(5)', pk: true },
        { name: 'TenNCC', type: 'varchar(50)' },
        { name: 'QuocGia', type: 'varchar(30)' },
        { name: 'Email', type: 'varchar(50)' },
      ],
    },
    {
      name: 'SANPHAM',
      description: 'Tân từ: Lưu trữ Sản phẩm (Mã SP, Tên SP, Loại SP, Đơn vị tính, Giá bán, Mã NCC).',
      columns: [
        { name: 'MaSP', type: 'char(5)', pk: true },
        { name: 'TenSP', type: 'varchar(50)' },
        { name: 'LoaiSP', type: 'varchar(30)' },
        { name: 'DonViTinh', type: 'varchar(20)' },
        { name: 'GiaBan', type: 'money' },
        { name: 'MaNCC', type: 'char(5)', fk: 'NHACUNGCAP(MaNCC)' },
      ],
    },
    {
      name: 'KHACHHANG',
      description: 'Tân từ: Lưu trữ Khách hàng (Mã KH, Họ tên, Số ĐT, Ngày sinh, Ngày đăng ký, Hạng thành viên).',
      columns: [
        { name: 'MaKH', type: 'char(5)', pk: true },
        { name: 'HoTen', type: 'varchar(50)' },
        { name: 'SoDT', type: 'varchar(15)' },
        { name: 'NgaySinh', type: 'smalldatetime' },
        { name: 'NgayDK', type: 'smalldatetime' },
        { name: 'HangTV', type: 'varchar(20)' },
      ],
    },
    {
      name: 'DONHANG',
      description: 'Tân từ: Lưu trữ Đơn hàng (Mã ĐH, Mã KH, Ngày đặt, Tổng tiền, Trạng thái).',
      columns: [
        { name: 'MaDH', type: 'char(5)', pk: true },
        { name: 'MaKH', type: 'char(5)', fk: 'KHACHHANG(MaKH)' },
        { name: 'NgayDat', type: 'smalldatetime' },
        { name: 'TongTien', type: 'money' },
        { name: 'TrangThai', type: 'varchar(20)' },
      ],
    },
    {
      name: 'CT_DONHANG',
      description: 'Tân từ: Chi tiết đơn hàng (Mã ĐH, Mã SP, Số lượng).',
      columns: [
        { name: 'MaDH', type: 'char(5)', pk: true, fk: 'DONHANG(MaDH)' },
        { name: 'MaSP', type: 'char(5)', pk: true, fk: 'SANPHAM(MaSP)' },
        { name: 'SoLuong', type: 'int' },
      ],
    },
  ],
  setupDdl: `
    CREATE TABLE NHACUNGCAP (MaNCC TEXT PRIMARY KEY, TenNCC TEXT, QuocGia TEXT, Email TEXT);
    CREATE TABLE SANPHAM (MaSP TEXT PRIMARY KEY, TenSP TEXT, LoaiSP TEXT, DonViTinh TEXT, GiaBan REAL, MaNCC TEXT REFERENCES NHACUNGCAP(MaNCC));
    CREATE TABLE KHACHHANG (MaKH TEXT PRIMARY KEY, HoTen TEXT, SoDT TEXT, NgaySinh TEXT, NgayDK TEXT, HangTV TEXT);
    CREATE TABLE DONHANG (MaDH TEXT PRIMARY KEY, MaKH TEXT REFERENCES KHACHHANG(MaKH), NgayDat TEXT, TongTien REAL, TrangThai TEXT);
    CREATE TABLE CT_DONHANG (MaDH TEXT REFERENCES DONHANG(MaDH), MaSP TEXT REFERENCES SANPHAM(MaSP), SoLuong INTEGER, PRIMARY KEY (MaDH, MaSP));
  `,
  seedSql: `
    INSERT INTO NHACUNGCAP VALUES
    ('NCC01','TechPro VN','Viet Nam','contact@techpro.example'),
    ('NCC02','Nihon Gear','Nhat Ban','sales@nihon.example'),
    ('NCC03','Korea Digital','Han Quoc','info@korea.example');

    INSERT INTO SANPHAM VALUES
    ('SP001','Ban phim co K1','Phu kien','Cai',1200000,'NCC02'),
    ('SP002','Chuot khong day M2','Phu kien','Cai',450000,'NCC02'),
    ('SP003','Man hinh 27 inch','Man hinh','Cai',5200000,'NCC03'),
    ('SP004','Tai nghe Studio','Am thanh','Bo',1800000,'NCC03'),
    ('SP005','Cap sac Type-C','Phu kien','Sợi',120000,'NCC01'),
    ('SP006','De tan nhiet','Phu kien','Cai',350000,'NCC01');

    INSERT INTO KHACHHANG VALUES
    ('KH001','Nguyen Minh Tuan','0901112233','1998-05-12','2023-02-10','VIP'),
    ('KH002','Tran Thi Lan','0902223344','2001-09-20','2024-01-15','Than thiet'),
    ('KH003','Le Hoang Nam','0903334455','1995-11-03','2024-06-01','Pho thong'),
    ('KH004','Pham Thao Vy','0904445566','2003-03-18','2025-01-05','VIP');

    INSERT INTO DONHANG VALUES
    ('DH001','KH001','2025-01-12',1650000,'Hoan tat'),
    ('DH002','KH001','2025-02-20',7000000,'Hoan tat'),
    ('DH003','KH002','2025-03-08',5650000,'Hoan tat'),
    ('DH004','KH003','2025-04-02',470000,'Hoan tat'),
    ('DH005','KH004','2025-05-10',1200000,'Dang giao');

    INSERT INTO CT_DONHANG VALUES
    ('DH001','SP001',1),('DH001','SP002',1),
    ('DH002','SP003',1),('DH002','SP004',1),
    ('DH003','SP002',1),('DH003','SP003',1),
    ('DH004','SP005',1),('DH004','SP006',1),
    ('DH005','SP001',1);
  `,
  questions: [
    {
      id: 'b01-q1',
      index: 1,
      title: '1. Tạo lược đồ cơ sở dữ liệu QLCUAHANG',
      prompt: 'Tạo đầy đủ 5 bảng của CSDL QLCUAHANG kèm khai báo khóa chính và khóa ngoại.',
      points: 2,
      category: 'ddl',
      expectedTables: ['NHACUNGCAP', 'SANPHAM', 'KHACHHANG', 'DONHANG', 'CT_DONHANG'],
      referenceSql: `CREATE TABLE NHACUNGCAP (
  MaNCC CHAR(5) PRIMARY KEY,
  TenNCC VARCHAR(50),
  QuocGia VARCHAR(30),
  Email VARCHAR(50)
);
CREATE TABLE SANPHAM (
  MaSP CHAR(5) PRIMARY KEY,
  TenSP VARCHAR(50),
  LoaiSP VARCHAR(30),
  DonViTinh VARCHAR(20),
  GiaBan MONEY,
  MaNCC CHAR(5) REFERENCES NHACUNGCAP(MaNCC)
);
CREATE TABLE KHACHHANG (
  MaKH CHAR(5) PRIMARY KEY,
  HoTen VARCHAR(50),
  SoDT VARCHAR(15),
  NgaySinh SMALLDATETIME,
  NgayDK SMALLDATETIME,
  HangTV VARCHAR(20)
);
CREATE TABLE DONHANG (
  MaDH CHAR(5) PRIMARY KEY,
  MaKH CHAR(5) REFERENCES KHACHHANG(MaKH),
  NgayDat SMALLDATETIME,
  TongTien MONEY,
  TrangThai VARCHAR(20)
);
CREATE TABLE CT_DONHANG (
  MaDH CHAR(5) REFERENCES DONHANG(MaDH),
  MaSP CHAR(5) REFERENCES SANPHAM(MaSP),
  SoLuong INT,
  PRIMARY KEY (MaDH, MaSP)
);`,
    },
    {
      id: 'b01-q2',
      index: 2,
      title: '2. Thêm cột GhiChu vào bảng SANPHAM',
      prompt: 'Thêm thuộc tính GhiChu có kiểu dữ liệu varchar(100) cho quan hệ SANPHAM.',
      points: 0.5,
      category: 'ddl',
      expectedKeywords: ['ALTER TABLE', 'SANPHAM', 'ADD', 'GhiChu'],
      referenceSql: `ALTER TABLE SANPHAM ADD GhiChu VARCHAR(100);`,
    },
    {
      id: 'b01-q3',
      index: 3,
      title: '3. Sửa kiểu dữ liệu cột GhiChu',
      prompt: 'Đổi kiểu dữ liệu của cột GhiChu trong bảng SANPHAM thành varchar(255).',
      points: 0.5,
      category: 'ddl',
      expectedKeywords: ['ALTER TABLE', 'SANPHAM', 'ALTER COLUMN', 'GhiChu'],
      referenceSql: `ALTER TABLE SANPHAM ALTER COLUMN GhiChu VARCHAR(255);`,
    },
    {
      id: 'b01-q4',
      index: 4,
      title: '4. Xóa cột GhiChu khỏi SANPHAM',
      prompt: 'Xóa thuộc tính GhiChu khỏi bảng SANPHAM.',
      points: 0.5,
      category: 'ddl',
      expectedKeywords: ['ALTER TABLE', 'SANPHAM', 'DROP COLUMN', 'GhiChu'],
      referenceSql: `ALTER TABLE SANPHAM DROP COLUMN GhiChu;`,
    },
    {
      id: 'b01-q5',
      index: 5,
      title: '5. Ràng buộc giá bán sản phẩm',
      prompt: 'Giá bán (GiaBan) của sản phẩm phải lớn hơn hoặc bằng 50.000 đồng.',
      points: 0.5,
      category: 'constraint',
      expectedKeywords: ['CHECK', 'SANPHAM', 'GiaBan', '50000'],
      referenceSql: `ALTER TABLE SANPHAM ADD CONSTRAINT CK_SP_GIABAN CHECK (GiaBan >= 50000);`,
    },
    {
      id: 'b01-q6',
      index: 6,
      title: '6. Ràng buộc ngày đăng ký > ngày sinh',
      prompt: 'Ngày đăng ký thành viên (NgayDK) của khách hàng phải lớn hơn ngày sinh (NgaySinh) của khách hàng đó.',
      points: 0.5,
      category: 'constraint',
      expectedKeywords: ['CHECK', 'KHACHHANG', 'NgayDK', 'NgaySinh'],
      referenceSql: `ALTER TABLE KHACHHANG ADD CONSTRAINT CK_KH_NGAY CHECK (NgayDK > NgaySinh);`,
    },
    {
      id: 'b01-q7',
      index: 7,
      title: '7. Trigger kiểm tra ngày đặt hàng >= ngày đăng ký',
      prompt: 'Viết TRIGGER kiểm tra khi thêm hoặc cập nhật bảng DONHANG. Nếu ngày đặt (NgayDat) nhỏ hơn ngày đăng ký (NgayDK) của khách hàng tương ứng, báo lỗi và hủy giao dịch.',
      points: 1,
      category: 'trigger',
      expectedKeywords: ['TRIGGER', 'DONHANG', 'NgayDat', 'NgayDK'],
      referenceSql: `CREATE TRIGGER TRG_DH_NGAYDAT
ON DONHANG
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT * FROM inserted i
    JOIN KHACHHANG k ON i.MaKH = k.MaKH
    WHERE i.NgayDat < k.NgayDK
  )
  BEGIN
    RAISERROR('NgayDat phai >= NgayDK!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
    },
    {
      id: 'b01-q8',
      index: 8,
      title: '8. Cập nhật giảm giá 10% sản phẩm nhà cung cấp Việt Nam',
      prompt: 'Cập nhật giảm 10% giá bán cho các sản phẩm do nhà cung cấp ở quốc gia “Viet Nam” cung cấp.',
      points: 0.5,
      category: 'dml',
      dmlCheckSql: `SELECT MaSP, GiaBan FROM SANPHAM ORDER BY MaSP;`,
      referenceSql: `UPDATE SANPHAM
SET GiaBan = GiaBan * 0.9
WHERE MaNCC IN (
  SELECT MaNCC FROM NHACUNGCAP WHERE QuocGia = 'Viet Nam'
);`,
    },
    {
      id: 'b01-q9',
      index: 9,
      title: '9. Lọc sản phẩm thuộc loại Phụ kiện giá > 300.000',
      prompt: 'Liệt kê các sản phẩm (MaSP, TenSP, GiaBan) thuộc loại “Phụ kiện” có giá bán lớn hơn 300.000 đồng.',
      points: 1,
      category: 'dql',
      referenceSql: `SELECT MaSP, TenSP, GiaBan
FROM SANPHAM
WHERE LoaiSP = 'Phu kien' AND GiaBan > 300000;`,
    },
    {
      id: 'b01-q10',
      index: 10,
      title: '10. Thống kê số lượng sản phẩm theo từng nhà cung cấp',
      prompt: 'Thống kê số lượng sản phẩm của mỗi nhà cung cấp. Hiển thị: MaNCC, TenNCC, SoSanPham. Sắp xếp giảm dần theo SoSanPham.',
      points: 1,
      category: 'dql',
      orderSensitive: true,
      referenceSql: `SELECT N.MaNCC, N.TenNCC, COUNT(S.MaSP) AS SoSanPham
FROM NHACUNGCAP N
LEFT JOIN SANPHAM S ON N.MaNCC = S.MaNCC
GROUP BY N.MaNCC, N.TenNCC
ORDER BY SoSanPham DESC;`,
    },
    {
      id: 'b01-q11',
      index: 11,
      title: '11. Tìm giá trị đơn hàng cao nhất và thấp nhất',
      prompt: 'Cho biết tổng tiền đơn hàng cao nhất và thấp nhất trong bảng DONHANG (chỉ xét các đơn “Hoàn tất”). Hiển thị: CaoNhat, ThapNhat.',
      points: 1,
      category: 'dql',
      referenceSql: `SELECT MAX(TongTien) AS CaoNhat, MIN(TongTien) AS ThapNhat
FROM DONHANG
WHERE TrangThai = 'Hoan tat';`,
    },
    {
      id: 'b01-q12',
      index: 12,
      title: '12. Khách hàng đã mua tất cả sản phẩm của nhà cung cấp Nhật Bản',
      prompt: 'Tìm khách hàng (MaKH, HoTen) đã mua tất cả các sản phẩm do nhà cung cấp ở quốc gia “Nhat Ban” cung cấp.',
      points: 1,
      category: 'dql',
      referenceSql: `SELECT KH.MaKH, KH.HoTen
FROM KHACHHANG KH
WHERE NOT EXISTS (
  SELECT * FROM SANPHAM SP
  JOIN NHACUNGCAP NCC ON SP.MaNCC = NCC.MaNCC
  WHERE NCC.QuocGia = 'Nhat Ban'
    AND NOT EXISTS (
      SELECT * FROM DONHANG DH
      JOIN CT_DONHANG CT ON DH.MaDH = CT.MaDH
      WHERE DH.MaKH = KH.MaKH AND CT.MaSP = SP.MaSP
    )
);`,
    },
  ],
};
