import type { Assignment, ClassItem } from './types';

export const COMMUNITY_SHARED_CLASS: ClassItem = {
  id: 'cls-community-shared',
  name: 'Đề thi thử do sinh viên chia sẻ',
  semester: 'Đóng góp cộng đồng',
  instructor: 'Sinh viên chia sẻ',
  description: 'Các đề thi thử do sinh viên chia sẻ để mọi người cùng luyện tập',
};

export const COMMUNITY_SHARED_EXAMS: Assignment[] = [
  // Đề Chia Sẻ 01 - QLRESORT (90 phút)
  {
    id: 'shared-de-01',
    classId: COMMUNITY_SHARED_CLASS.id,
    title: 'Đề Chia Sẻ 01 - Quản lý cho thuê khu nghỉ dưỡng (QLRESORT)',
    code: 'Chia Sẻ 01',
    sourceNote: 'Sinh viên chia sẻ',
    type: 'exam',
    durationMinutes: 90,
    openTime: 'Sinh viên chia sẻ',
    deadline: '90 phút',
    dbName: 'QLRESORT',
    schemaLabel: 'QLRESORT-Shared01',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý cho thuê khu nghỉ dưỡng” (QLRESORT) gồm các quan hệ sau:',
    tables: [
      {
        name: 'PHONG',
        description: 'Tân từ: Lưu trữ thông tin Phòng (Mã phòng, Loại phòng, Giá phòng theo ngày, Tình trạng phòng, Diện tích m²).',
        columns: [
          { name: 'MaPH', type: 'char(5)', pk: true },
          { name: 'LoaiPhong', type: 'varchar(50)' },
          { name: 'GiaPhong', type: 'money' },
          { name: 'TinhTrangPhong', type: 'nvarchar(20)' },
          { name: 'DienTich', type: 'float' },
        ],
      },
      {
        name: 'DICHVU',
        description: 'Tân từ: Lưu trữ thông tin Dịch vụ (Mã dịch vụ, Tên dịch vụ, Đơn giá).',
        columns: [
          { name: 'MaDV', type: 'char(5)', pk: true },
          { name: 'TenDV', type: 'nvarchar(50)' },
          { name: 'DonGia', type: 'money' },
        ],
      },
      {
        name: 'KHACHHANG',
        description: 'Tân từ: Lưu trữ thông tin Khách hàng (Mã KH, Họ tên, CCCD, Ngày sinh, Giới tính, Số ĐT, Email, Địa chỉ).',
        columns: [
          { name: 'MaKH', type: 'char(5)', pk: true },
          { name: 'HoTen', type: 'nvarchar(50)' },
          { name: 'CCCD', type: 'varchar(12)' },
          { name: 'NgaySinh', type: 'smalldatetime' },
          { name: 'GioiTinh', type: 'nvarchar(10)' },
          { name: 'SoDT', type: 'varchar(15)' },
          { name: 'Email', type: 'varchar(50)' },
          { name: 'DiaChi', type: 'nvarchar(150)' },
        ],
      },
      {
        name: 'DATPHONG',
        description: 'Tân từ: Lưu trữ thông tin Đặt phòng (Mã đặt phòng, Mã KH, Mã phòng, Ngày đặt, Ngày nhận, Ngày trả, Trạng thái).',
        columns: [
          { name: 'MaDatPhong', type: 'char(5)', pk: true },
          { name: 'MaKH', type: 'char(5)', fk: 'KHACHHANG(MaKH)' },
          { name: 'MaPH', type: 'char(5)', fk: 'PHONG(MaPH)' },
          { name: 'NgayDat', type: 'smalldatetime' },
          { name: 'NgayCheckIn', type: 'smalldatetime' },
          { name: 'NgayCheckOut', type: 'smalldatetime' },
          { name: 'TrangThai', type: 'nvarchar(20)' },
        ],
      },
      {
        name: 'THANHTOAN',
        description: 'Tân từ: Lưu trữ thông tin Thanh toán (Mã thanh toán, Mã đặt phòng, Số tiền, Phương thức, Tình trạng, Ngày thanh toán).',
        columns: [
          { name: 'MaThanhToan', type: 'char(5)', pk: true },
          { name: 'MaDatPhong', type: 'char(5)', fk: 'DATPHONG(MaDatPhong)' },
          { name: 'SoTien', type: 'money' },
          { name: 'PTThanhToan', type: 'nvarchar(20)' },
          { name: 'TTThanhToan', type: 'nvarchar(30)' },
          { name: 'NgayThanhToan', type: 'smalldatetime' },
        ],
      },
      {
        name: 'CTDICHVU',
        description: 'Tân từ: Lưu trữ thông tin Chi tiết dịch vụ đã sử dụng (Mã đặt phòng, Mã dịch vụ, Ngày sử dụng, Số lượng, Thành tiền).',
        columns: [
          { name: 'MaDatPhong', type: 'char(5)', pk: true, fk: 'DATPHONG(MaDatPhong)' },
          { name: 'MaDV', type: 'char(5)', pk: true, fk: 'DICHVU(MaDV)' },
          { name: 'NgaySuDung', type: 'smalldatetime', pk: true },
          { name: 'SoLuong', type: 'int' },
          { name: 'ThanhTien', type: 'money' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE PHONG (MaPH TEXT PRIMARY KEY, LoaiPhong TEXT, GiaPhong REAL, TinhTrangPhong TEXT, DienTich REAL);
      CREATE TABLE DICHVU (MaDV TEXT PRIMARY KEY, TenDV TEXT, DonGia REAL);
      CREATE TABLE KHACHHANG (MaKH TEXT PRIMARY KEY, HoTen TEXT, CCCD TEXT, NgaySinh TEXT, GioiTinh TEXT, SoDT TEXT, Email TEXT, DiaChi TEXT);
      CREATE TABLE DATPHONG (MaDatPhong TEXT PRIMARY KEY, MaKH TEXT REFERENCES KHACHHANG(MaKH), MaPH TEXT REFERENCES PHONG(MaPH), NgayDat TEXT, NgayCheckIn TEXT, NgayCheckOut TEXT, TrangThai TEXT);
      CREATE TABLE THANHTOAN (MaThanhToan TEXT PRIMARY KEY, MaDatPhong TEXT REFERENCES DATPHONG(MaDatPhong), SoTien REAL, PTThanhToan TEXT, TTThanhToan TEXT, NgayThanhToan TEXT);
      CREATE TABLE CTDICHVU (MaDatPhong TEXT REFERENCES DATPHONG(MaDatPhong), MaDV TEXT REFERENCES DICHVU(MaDV), NgaySuDung TEXT, SoLuong INTEGER, ThanhTien REAL, PRIMARY KEY (MaDatPhong, MaDV, NgaySuDung));
    `,
    seedSql: `
      INSERT INTO PHONG VALUES
      ('PH001','Deluxe',2200000,'Trong',42),
      ('PH002','Deluxe',2800000,'Dang o',48),
      ('PH003','Suite',4500000,'Da dat',65),
      ('PH004','Suite',5200000,'Trong',72),
      ('PH005','Standard',950000,'Trong',24),
      ('PH006','Standard',1100000,'Dang bao tri',26);

      INSERT INTO DICHVU VALUES
      ('DV001','Spa',750000),
      ('DV002','Massage',550000),
      ('DV003','An uong',320000),
      ('DV004','Khu vui choi',400000),
      ('DV005','Thue xe',850000);

      INSERT INTO KHACHHANG VALUES
      ('KH001','Nguyen Minh Khoa','079201001122','1997-04-12','Nam','0901234561','khoa@example.com','TP HCM'),
      ('KH002','Tran Thao Nhi','079201002233','1999-08-25','Nu','0912345672','nhi@example.com','Da Nang'),
      ('KH003','Le Hoang Phuc','079201003344','1994-11-05','Nam','0933456783','phuc@example.com','Ha Noi'),
      ('KH004','Pham Bao Vy','079201004455','2001-02-19','Nu','0984567894','vy@example.com','Can Tho'),
      ('KH005','Vo Quoc Dung','079201005566','1992-07-03','Nam','0355678905','dung@example.com','Hue');

      INSERT INTO DATPHONG VALUES
      ('DP001','KH001','PH001','2025-01-10','2025-01-15','2025-01-18','Da xac nhan'),
      ('DP002','KH002','PH002','2025-02-05','2025-02-10','2025-02-14','Da xac nhan'),
      ('DP003','KH003','PH003','2025-03-01','2025-03-05','2025-03-09','Da xac nhan'),
      ('DP004','KH001','PH003','2025-05-12','2025-05-20','2025-05-23','Da xac nhan'),
      ('DP005','KH004','PH005','2025-06-02','2025-06-08','2025-06-11','Cho xac nhan'),
      ('DP006','KH002','PH004','2025-10-01','2025-10-10','2025-10-14','Da xac nhan'),
      ('DP007','KH003','PH001','2025-10-18','2025-10-22','2025-10-25','Da xac nhan'),
      ('DP008','KH005','PH003','2025-11-05','2025-11-12','2025-11-15','Da huy');

      INSERT INTO THANHTOAN VALUES
      ('TT001','DP001',6600000,'Chuyen khoan','Da thanh toan','2025-01-18'),
      ('TT002','DP002',11200000,'Tien mat','Da thanh toan','2025-02-14'),
      ('TT003','DP003',18000000,'Chuyen khoan','Da thanh toan','2025-03-09'),
      ('TT004','DP004',13500000,'Voucher','Da thanh toan','2025-05-23'),
      ('TT005','DP005',0,'Tien mat','Chua thanh toan',NULL),
      ('TT006','DP006',20800000,'Chuyen khoan','Da thanh toan','2025-10-14'),
      ('TT007','DP007',6600000,'Tien mat','Da thanh toan','2025-10-25'),
      ('TT008','DP008',0,'Chuyen khoan','Chua thanh toan',NULL);

      INSERT INTO CTDICHVU VALUES
      ('DP001','DV001','2025-01-15',3,2250000),
      ('DP001','DV002','2025-01-15',1,550000),
      ('DP001','DV003','2025-01-16',2,640000),
      ('DP002','DV001','2025-02-10',2,1500000),
      ('DP002','DV002','2025-02-10',2,1100000),
      ('DP002','DV003','2025-02-11',1,320000),
      ('DP003','DV001','2025-03-06',2,1500000),
      ('DP003','DV003','2025-03-07',2,640000),
      ('DP003','DV004','2025-03-07',2,800000),
      ('DP004','DV005','2025-05-21',1,850000),
      ('DP006','DV001','2025-10-11',1,750000),
      ('DP006','DV004','2025-10-12',2,800000),
      ('DP007','DV002','2025-10-22',1,550000);
    `,
    questions: [
      {
        id: 'sh01-q1',
        index: 1,
        title: 'Câu 1. Tạo các quan hệ trong CSDL QLRESORT',
        prompt: 'Tạo các quan hệ trong CSDL “QLRESORT” theo bảng thuộc tính được cung cấp. Khai báo khóa chính, khóa ngoại.',
        points: 1.5,
        category: 'ddl',
        expectedTables: ['PHONG', 'DICHVU', 'KHACHHANG', 'DATPHONG', 'THANHTOAN', 'CTDICHVU'],
        referenceSql: `CREATE TABLE PHONG (
  MaPH CHAR(5) PRIMARY KEY,
  LoaiPhong VARCHAR(50),
  GiaPhong MONEY,
  TinhTrangPhong NVARCHAR(20),
  DienTich FLOAT
);

CREATE TABLE DICHVU (
  MaDV CHAR(5) PRIMARY KEY,
  TenDV NVARCHAR(50),
  DonGia MONEY
);

CREATE TABLE KHACHHANG (
  MaKH CHAR(5) PRIMARY KEY,
  HoTen NVARCHAR(50),
  CCCD VARCHAR(12),
  NgaySinh SMALLDATETIME,
  GioiTinh NVARCHAR(10),
  SoDT VARCHAR(15),
  Email VARCHAR(50),
  DiaChi NVARCHAR(150)
);

CREATE TABLE DATPHONG (
  MaDatPhong CHAR(5) PRIMARY KEY,
  MaKH CHAR(5) REFERENCES KHACHHANG(MaKH),
  MaPH CHAR(5) REFERENCES PHONG(MaPH),
  NgayDat SMALLDATETIME,
  NgayCheckIn SMALLDATETIME,
  NgayCheckOut SMALLDATETIME,
  TrangThai NVARCHAR(20)
);

CREATE TABLE THANHTOAN (
  MaThanhToan CHAR(5) PRIMARY KEY,
  MaDatPhong CHAR(5) REFERENCES DATPHONG(MaDatPhong),
  SoTien MONEY,
  PTThanhToan NVARCHAR(20),
  TTThanhToan NVARCHAR(30),
  NgayThanhToan SMALLDATETIME
);

CREATE TABLE CTDICHVU (
  MaDatPhong CHAR(5) REFERENCES DATPHONG(MaDatPhong),
  MaDV CHAR(5) REFERENCES DICHVU(MaDV),
  NgaySuDung SMALLDATETIME,
  SoLuong INT,
  ThanhTien MONEY,
  PRIMARY KEY (MaDatPhong, MaDV, NgaySuDung)
);`,
      },
      {
        id: 'sh01-q2',
        index: 2,
        title: 'Câu 2. Ràng buộc giá phòng Deluxe',
        prompt: 'Đối với các phòng thuộc loại phòng “Deluxe”, giá thuê theo ngày phải lớn hơn 500.000 đồng.',
        points: 0.75,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'PHONG', 'GiaPhong'],
        referenceSql: `ALTER TABLE PHONG ADD CONSTRAINT CK_PHONG_DELUXE CHECK (LoaiPhong <> 'Deluxe' OR GiaPhong > 500000);`,
      },
      {
        id: 'sh01-q3',
        index: 3,
        title: 'Câu 3. Ràng buộc Email khách hàng',
        prompt: 'Email của khách hàng phải chứa ký tự ‘@’, và không được để trống.',
        points: 0.75,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'KHACHHANG', 'Email', '@'],
        referenceSql: `ALTER TABLE KHACHHANG ADD CONSTRAINT CK_KH_EMAIL CHECK (Email IS NOT NULL AND Email LIKE '%@%');`,
      },
      {
        id: 'sh01-q4',
        index: 4,
        title: 'Câu 4. Trigger kiểm tra ngày sử dụng dịch vụ',
        prompt: 'Viết TRIGGER để kiểm tra khi thêm hoặc cập nhật dữ liệu vào bảng CTDICHVU. Nếu ngày sử dụng dịch vụ (NgaySuDung) không nằm trong khoảng thời gian lưu trú từ NgayCheckIn đến NgayCheckOut của đơn đặt phòng tương ứng, thì trigger phải báo lỗi và hủy giao dịch.',
        points: 1.5,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'CTDICHVU', 'NgaySuDung', 'NgayCheckIn', 'NgayCheckOut'],
        referenceSql: `CREATE TRIGGER TRG_CTDICHVU_NGAY
ON CTDICHVU
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT *
    FROM inserted i
    JOIN DATPHONG d ON i.MaDatPhong = d.MaDatPhong
    WHERE i.NgaySuDung < d.NgayCheckIn OR i.NgaySuDung > d.NgayCheckOut
  )
  BEGIN
    RAISERROR('NgaySuDung phai nam trong khoang NgayCheckIn den NgayCheckOut!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'sh01-q5',
        index: 5,
        title: 'Câu 5. Dịch vụ quý IV/2025 của phòng Suite đã xác nhận',
        prompt: 'Hãy tìm các dịch vụ (MaDV, TenDV) được khách hàng sử dụng trong quý IV năm 2025, với điều kiện đơn đặt phòng có trạng thái “Đã xác nhận” và thuộc loại phòng “Suite”.',
        points: 1.0,
        category: 'dql',
        referenceSql: `SELECT DISTINCT DV.MaDV, DV.TenDV
FROM DICHVU DV
JOIN CTDICHVU CT ON DV.MaDV = CT.MaDV
JOIN DATPHONG DP ON CT.MaDatPhong = DP.MaDatPhong
JOIN PHONG P ON DP.MaPH = P.MaPH
WHERE YEAR(CT.NgaySuDung) = 2025
  AND DATEPART(QUARTER, CT.NgaySuDung) = 4
  AND DP.TrangThai = 'Da xac nhan'
  AND P.LoaiPhong = 'Suite';`,
      },
      {
        id: 'sh01-q6',
        index: 6,
        title: 'Câu 6. Số khách hàng khác nhau đặt phòng 6 tháng đầu 2025',
        prompt: 'Trong sáu tháng đầu năm 2025, thống kê số lượng khách hàng khác nhau đã đặt phòng có tình trạng thanh toán (TTThanhToan) là “Đã thanh toán” của tất cả các phòng, kể cả những phòng không có khách hàng đặt phòng thỏa mãn điều kiện (số khách đặt bằng 0). Thông tin hiển thị: MaPH, LoaiPhong, SoKhachDat. Sắp xếp kết quả theo SoKhachDat giảm dần.',
        points: 1.0,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT P.MaPH, P.LoaiPhong, COUNT(DISTINCT CASE WHEN TT.TTThanhToan = 'Da thanh toan' THEN DP.MaKH END) AS SoKhachDat
FROM PHONG P
LEFT JOIN DATPHONG DP
  ON P.MaPH = DP.MaPH
  AND YEAR(DP.NgayDat) = 2025
  AND MONTH(DP.NgayDat) BETWEEN 1 AND 6
LEFT JOIN THANHTOAN TT
  ON DP.MaDatPhong = TT.MaDatPhong
GROUP BY P.MaPH, P.LoaiPhong
ORDER BY SoKhachDat DESC;`,
      },
      {
        id: 'sh01-q7',
        index: 7,
        title: 'Câu 7. Đơn phòng Deluxe năm 2025 dùng cả Spa và Massage ngày CheckIn',
        prompt: 'Trong năm 2025, xác định các đơn đặt phòng (MaDatPhong) đã đặt phòng thuộc loại phòng là “Deluxe” có sử dụng cả hai dịch vụ có tên là “Spa” và “Massage” trong ngày nhận phòng (NgayCheckIn).',
        points: 1.0,
        category: 'dql',
        referenceSql: `SELECT DP.MaDatPhong
FROM DATPHONG DP
JOIN PHONG P ON DP.MaPH = P.MaPH
JOIN CTDICHVU CT ON DP.MaDatPhong = CT.MaDatPhong
JOIN DICHVU DV ON CT.MaDV = DV.MaDV
WHERE YEAR(DP.NgayDat) = 2025
  AND P.LoaiPhong = 'Deluxe'
  AND CT.NgaySuDung = DP.NgayCheckIn
  AND DV.TenDV = 'Spa'
INTERSECT
SELECT DP.MaDatPhong
FROM DATPHONG DP
JOIN PHONG P ON DP.MaPH = P.MaPH
JOIN CTDICHVU CT ON DP.MaDatPhong = CT.MaDatPhong
JOIN DICHVU DV ON CT.MaDV = DV.MaDV
WHERE YEAR(DP.NgayDat) = 2025
  AND P.LoaiPhong = 'Deluxe'
  AND CT.NgaySuDung = DP.NgayCheckIn
  AND DV.TenDV = 'Massage';`,
      },
      {
        id: 'sh01-q8',
        index: 8,
        title: 'Câu 8. Dịch vụ nhiều nhất quý I/2025 trong đơn chi phí DV cao nhất',
        prompt: 'Trong các dịch vụ có tổng số lượng sử dụng nhiều nhất trong quý I năm 2025, tìm những dịch vụ được sử dụng trong các đơn đặt phòng có tổng chi phí dịch vụ cao nhất (xét trên toàn bộ các đơn đặt phòng). Thông tin hiển thị: MaDV, TenDV, MaDatPhong, TongTienDichVu (tổng tiền của dịch vụ trong đơn đặt phòng tương ứng).',
        points: 1.25,
        category: 'dql',
        referenceSql: `WITH DV_MaxQ1 AS (
  SELECT TOP 1 WITH TIES DV.MaDV, DV.TenDV
  FROM DICHVU DV
  JOIN CTDICHVU CT ON DV.MaDV = CT.MaDV
  WHERE YEAR(CT.NgaySuDung) = 2025 AND DATEPART(QUARTER, CT.NgaySuDung) = 1
  GROUP BY DV.MaDV, DV.TenDV
  ORDER BY SUM(CT.SoLuong) DESC
),
DP_MaxDV AS (
  SELECT TOP 1 WITH TIES MaDatPhong, SUM(ThanhTien) AS TongChiPhiDV
  FROM CTDICHVU
  GROUP BY MaDatPhong
  ORDER BY SUM(ThanhTien) DESC
)
SELECT DM.MaDV, DM.TenDV, DP.MaDatPhong, SUM(CT.ThanhTien) AS TongTienDichVu
FROM DV_MaxQ1 DM
JOIN CTDICHVU CT ON DM.MaDV = CT.MaDV
JOIN DP_MaxDV DP ON CT.MaDatPhong = DP.MaDatPhong
GROUP BY DM.MaDV, DM.TenDV, DP.MaDatPhong;`,
      },
      {
        id: 'sh01-q9',
        index: 9,
        title: 'Câu 9. Dịch vụ được dùng bởi cả 3 khách hàng chi phí DV cao nhất',
        prompt: 'Liệt kê các dịch vụ (MaDV, TenDV) không bao gồm dịch vụ có tên là “Khu vui chơi”, đã được sử dụng bởi cả 3 khách hàng có tổng chi phí dịch vụ cao nhất trong các đơn đặt phòng có trạng thái “Đã xác nhận”.',
        points: 1.25,
        category: 'dql',
        referenceSql: `WITH Top3KH AS (
  SELECT TOP 3 DP.MaKH
  FROM DATPHONG DP
  JOIN CTDICHVU CT ON DP.MaDatPhong = CT.MaDatPhong
  WHERE DP.TrangThai = 'Da xac nhan'
  GROUP BY DP.MaKH
  ORDER BY SUM(CT.ThanhTien) DESC
)
SELECT DV.MaDV, DV.TenDV
FROM DICHVU DV
WHERE DV.TenDV <> 'Khu vui choi'
  AND NOT EXISTS (
    SELECT * FROM Top3KH K
    WHERE NOT EXISTS (
      SELECT * FROM DATPHONG DP
      JOIN CTDICHVU CT ON DP.MaDatPhong = CT.MaDatPhong
      WHERE DP.MaKH = K.MaKH
        AND DP.TrangThai = 'Da xac nhan'
        AND CT.MaDV = DV.MaDV
    )
  );`,
      },
    ],
  },

  // Đề Chia Sẻ 02 - QLBenCang (60 phút)
  {
    id: 'shared-de-02',
    classId: COMMUNITY_SHARED_CLASS.id,
    title: 'Đề Chia Sẻ 02 - Quản lý Bến cảng (QLBenCang)',
    code: 'Chia Sẻ 02',
    sourceNote: 'Sinh viên chia sẻ',
    type: 'exam',
    durationMinutes: 60,
    openTime: 'Sinh viên chia sẻ',
    deadline: '60 phút',
    dbName: 'QLBenCang',
    schemaLabel: 'QLBenCang-Shared02',
    allowDiacriticFold: true,
    descriptionIntro: 'Cho lược đồ CSDL “Quản lý bến cảng” (QLBenCang) gồm 4 quan hệ sau:',
    tables: [
      {
        name: 'CANGBIEN',
        description: 'Mô tả: Lược đồ quan hệ CANGBIEN mô tả các cảng biển đang được quản lý (số hiệu cảng biển, tên cảng, tỉnh/thành phố, loại cảng biển).',
        columns: [
          { name: 'SHCB', type: 'char(5)', pk: true },
          { name: 'TENCANG', type: 'nvarchar(100)' },
          { name: 'TINHTP', type: 'nvarchar(50)' },
          { name: 'LOAICB', type: 'nvarchar(10)' },
        ],
      },
      {
        name: 'TAU',
        description: 'Mô tả: Lược đồ quan hệ TAU mô tả thông tin tàu bè cập cảng (số IMO, tên tàu, kiểu/công dụng, tổng công suất mã lực).',
        columns: [
          { name: 'SOIMO', type: 'char(7)', pk: true },
          { name: 'TENTAU', type: 'nvarchar(100)' },
          { name: 'CONGDUNG', type: 'nvarchar(50)' },
          { name: 'TONGCS', type: 'int' },
        ],
      },
      {
        name: 'BENCANG',
        description: 'Mô tả: Lược đồ quan hệ BENCANG mô tả thông tin các bến cảng thuộc quản lý của cảng biển (mã bến, số hiệu cảng, tên bến, số lượng tàu tối đa).',
        columns: [
          { name: 'MABC', type: 'varchar(5)', pk: true },
          { name: 'SHCB', type: 'char(5)', fk: 'CANGBIEN(SHCB)' },
          { name: 'TENBC', type: 'nvarchar(100)' },
          { name: 'SLTMAX', type: 'int' },
        ],
      },
      {
        name: 'CAPCANG',
        description: 'Mô tả: Lược đồ quan hệ CAPCANG mô tả nhật ký cập cảng của các tàu (số IMO, mã bến cảng, ngày cập cảng, ngày rời đi).',
        columns: [
          { name: 'SOIMO', type: 'char(7)', pk: true, fk: 'TAU(SOIMO)' },
          { name: 'MABC', type: 'varchar(5)', pk: true, fk: 'BENCANG(MABC)' },
          { name: 'NGCAP', type: 'date', pk: true },
          { name: 'NGDI', type: 'date' },
        ],
      },
    ],
    setupDdl: `
      CREATE TABLE CANGBIEN (SHCB TEXT PRIMARY KEY, TENCANG TEXT, TINHTP TEXT, LOAICB TEXT);
      CREATE TABLE TAU (SOIMO TEXT PRIMARY KEY, TENTAU TEXT, CONGDUNG TEXT, TONGCS INTEGER);
      CREATE TABLE BENCANG (MABC TEXT PRIMARY KEY, SHCB TEXT REFERENCES CANGBIEN(SHCB), TENBC TEXT, SLTMAX INTEGER);
      CREATE TABLE CAPCANG (SOIMO TEXT REFERENCES TAU(SOIMO), MABC TEXT REFERENCES BENCANG(MABC), NGCAP TEXT, NGDI TEXT, PRIMARY KEY (SOIMO, MABC, NGCAP));
    `,
    seedSql: `
      INSERT INTO CANGBIEN VALUES
      ('CB001','Cang Hai Phong','Hai Phong','Loai 1'),
      ('CB002','Cang Cat Lai','TP HCM','Loai 1'),
      ('CB003','Cang Nha Trang','Khanh Hoa','Loai 2'),
      ('CB004','Cang Phu Quoc','Kien Giang','Loai 3'),
      ('CB005','Cang Con Dao','Ba Ria - Vung Tau','Loai 3');

      INSERT INTO TAU VALUES
      ('IMO0001','Tau Bien Dong','Tau khach',4500),
      ('IMO0002','Tau Pacific Star','Tau khach',6200),
      ('IMO0003','Tau Hoang Ha','Tau cho hang tong hop',8800),
      ('IMO0004','Tau Mekong Express','Tau khach',3800);

      INSERT INTO BENCANG VALUES
      ('BC001','CB001','Ben so 1 Hai Phong',6),
      ('BC002','CB001','Ben so 2 Hai Phong',4),
      ('BC003','CB002','Ben Cat Lai A',8),
      ('BC004','CB003','Ben Nha Trang Du lich',3),
      ('BC005','CB004','Ben An Thoi',4),
      ('BC006','CB005','Ben Ben Dam',3);

      INSERT INTO CAPCANG VALUES
      ('IMO0001','BC001','2025-01-05','2025-01-08'),
      ('IMO0002','BC001','2025-01-10','2025-01-12'),
      ('IMO0003','BC002','2025-01-15','2025-01-18'),
      ('IMO0001','BC003','2025-02-01','2025-02-04'),
      ('IMO0003','BC003','2025-02-06','2025-02-09'),
      ('IMO0002','BC004','2025-02-12','2025-02-15'),
      ('IMO0004','BC004','2025-02-18','2025-02-20'),
      ('IMO0001','BC005','2025-03-01','2025-03-04'),
      ('IMO0001','BC006','2025-03-10','2025-03-13'),
      ('IMO0004','BC005','2025-03-15','2025-03-17'),
      ('IMO0004','BC006','2025-03-22','2025-03-25'),
      ('IMO0003','BC005','2025-04-01','2025-04-05');
    `,
    questions: [
      {
        id: 'sh02-q1',
        index: 1,
        title: 'Câu 1. Tạo 4 bảng của CSDL QLBenCang',
        prompt: 'Tạo 4 table CANGBIEN, TAU, BENCANG, CAPCANG đúng theo đặc tả kiểu dữ liệu ở Mục II. Tạo khóa chính, khóa ngoại cho các table đó.',
        points: 2.0,
        category: 'ddl',
        expectedTables: ['CANGBIEN', 'TAU', 'BENCANG', 'CAPCANG'],
        referenceSql: `CREATE TABLE CANGBIEN (
  SHCB CHAR(5) PRIMARY KEY,
  TENCANG NVARCHAR(100),
  TINHTP NVARCHAR(50),
  LOAICB NVARCHAR(10)
);

CREATE TABLE TAU (
  SOIMO CHAR(7) PRIMARY KEY,
  TENTAU NVARCHAR(100),
  CONGDUNG NVARCHAR(50),
  TONGCS INT
);

CREATE TABLE BENCANG (
  MABC VARCHAR(5) PRIMARY KEY,
  SHCB CHAR(5) REFERENCES CANGBIEN(SHCB),
  TENBC NVARCHAR(100),
  SLTMAX INT
);

CREATE TABLE CAPCANG (
  SOIMO CHAR(7) REFERENCES TAU(SOIMO),
  MABC VARCHAR(5) REFERENCES BENCANG(MABC),
  NGCAP DATE,
  NGDI DATE,
  PRIMARY KEY (SOIMO, MABC, NGCAP)
);`,
      },
      {
        id: 'sh02-q2',
        index: 2,
        title: 'Câu 2. Ràng buộc giá trị loại cảng biển',
        prompt: 'Hiện thực ràng buộc toàn vẹn sau: Loại cảng biển chỉ có thể nhận các giá trị: Loại 1, Loại 2, Loại 3.',
        points: 1.0,
        category: 'constraint',
        expectedKeywords: ['CHECK', 'CANGBIEN', 'LOAICB', 'IN'],
        referenceSql: `ALTER TABLE CANGBIEN ADD CONSTRAINT CK_CB_LOAI CHECK (LOAICB IN ('Loai 1', 'Loai 2', 'Loai 3'));`,
      },
      {
        id: 'sh02-q3',
        index: 3,
        title: 'Câu 3. Trigger mỗi tàu tại 1 thời điểm chỉ cập 1 bến cảng',
        prompt: 'Hiện thực ràng buộc toàn vẹn sau: Tại một thời điểm, một tàu chỉ có thể cập một bến cảng duy nhất.',
        points: 2.0,
        category: 'trigger',
        expectedKeywords: ['TRIGGER', 'CAPCANG', 'SOIMO', 'NGCAP', 'NGDI'],
        referenceSql: `CREATE TRIGGER TRG_CAPCANG_TRUNGTHOIGIAN
ON CAPCANG
FOR INSERT, UPDATE
AS
BEGIN
  IF EXISTS (
    SELECT *
    FROM inserted i
    JOIN CAPCANG c ON i.SOIMO = c.SOIMO
    WHERE (i.MABC <> c.MABC OR i.NGCAP <> c.NGCAP)
      AND i.NGCAP <= c.NGDI
      AND c.NGCAP <= i.NGDI
  )
  BEGIN
    RAISERROR('Tai mot thoi diem, mot tau chi duoc cap mot ben cang duy nhat!', 16, 1);
    ROLLBACK TRANSACTION;
  END
END;`,
      },
      {
        id: 'sh02-q4',
        index: 4,
        title: 'Câu 4. Tàu cập cảng Loại 3 sắp xếp tăng dần theo tổng công suất',
        prompt: 'Tìm các tàu cập cảng Loại 3, kết quả sắp xếp tăng dần theo tổng công suất của tàu.',
        points: 1.0,
        category: 'dql',
        orderSensitive: true,
        referenceSql: `SELECT DISTINCT T.SOIMO, T.TENTAU, T.CONGDUNG, T.TONGCS
FROM TAU T
JOIN CAPCANG CC ON T.SOIMO = CC.SOIMO
JOIN BENCANG BC ON CC.MABC = BC.MABC
JOIN CANGBIEN CB ON BC.SHCB = CB.SHCB
WHERE CB.LOAICB = 'Loai 3'
ORDER BY T.TONGCS ASC;`,
      },
      {
        id: 'sh02-q5',
        index: 5,
        title: 'Câu 5. Cảng biển Loại 1 có số lượng tàu cập vào nhiều nhất',
        prompt: 'Tìm các cảng biển Loại 1 có số lượng tàu cập vào nhiều nhất.',
        points: 1.25,
        category: 'dql',
        referenceSql: `SELECT TOP 1 WITH TIES CB.SHCB, CB.TENCANG
FROM CANGBIEN CB
JOIN BENCANG BC ON CB.SHCB = BC.SHCB
JOIN CAPCANG CC ON BC.MABC = CC.MABC
WHERE CB.LOAICB = 'Loai 1'
GROUP BY CB.SHCB, CB.TENCANG
ORDER BY COUNT(DISTINCT CC.SOIMO) DESC;`,
      },
      {
        id: 'sh02-q6',
        index: 6,
        title: 'Câu 6. Cảng biển chỉ có Tàu khách, không có Tàu chở hàng tổng hợp',
        prompt: 'Tìm các cảng biển chỉ có Tàu khách cập vào, Tàu chở hàng tổng hợp không cập vào.',
        points: 1.25,
        category: 'dql',
        referenceSql: `SELECT CB.SHCB, CB.TENCANG
FROM CANGBIEN CB
JOIN BENCANG BC ON CB.SHCB = BC.SHCB
JOIN CAPCANG CC ON BC.MABC = CC.MABC
JOIN TAU T ON CC.SOIMO = T.SOIMO
WHERE T.CONGDUNG = 'Tau khach'
EXCEPT
SELECT CB.SHCB, CB.TENCANG
FROM CANGBIEN CB
JOIN BENCANG BC ON CB.SHCB = BC.SHCB
JOIN CAPCANG CC ON BC.MABC = CC.MABC
JOIN TAU T ON CC.SOIMO = T.SOIMO
WHERE T.CONGDUNG = 'Tau cho hang tong hop';`,
      },
      {
        id: 'sh02-q7',
        index: 7,
        title: 'Câu 7. Tàu đã cập vào tất cả các cảng biển Loại 3',
        prompt: 'Tìm tàu đã cập vào tất cả các cảng biển Loại 3.',
        points: 1.5,
        category: 'dql',
        referenceSql: `SELECT T.SOIMO, T.TENTAU
FROM TAU T
WHERE NOT EXISTS (
  SELECT *
  FROM CANGBIEN CB
  WHERE CB.LOAICB = 'Loai 3'
    AND NOT EXISTS (
      SELECT *
      FROM BENCANG BC
      JOIN CAPCANG CC ON BC.MABC = CC.MABC
      WHERE BC.SHCB = CB.SHCB AND CC.SOIMO = T.SOIMO
    )
);`,
      },
    ],
  },
];
