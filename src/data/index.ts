import { BASICS_ASSIGNMENT, BASICS_CLASS } from './basicsExam';
import { COMMUNITY_SHARED_CLASS, COMMUNITY_SHARED_EXAMS } from './communitySharedExams';
import { PRACTICE_CLASS, PRACTICE_EXAMS_1_TO_5 } from './practiceExams1to5';
import { PRACTICE_EXAMS_6_TO_10 } from './practiceExams6to10';
import type { Assignment, ClassItem } from './types';

export const CLASSES: ClassItem[] = [
  BASICS_CLASS,
  COMMUNITY_SHARED_CLASS,
  PRACTICE_CLASS,
];

export const ASSIGNMENTS: Assignment[] = [
  BASICS_ASSIGNMENT,
  ...COMMUNITY_SHARED_EXAMS,
  ...PRACTICE_EXAMS_1_TO_5,
  ...PRACTICE_EXAMS_6_TO_10,
];

export function getAssignmentById(id: string): Assignment | undefined {
  return ASSIGNMENTS.find((a) => a.id === id);
}

export function getClassById(id: string): ClassItem | undefined {
  return CLASSES.find((c) => c.id === id);
}

export function getAssignmentsByClass(classId: string): Assignment[] {
  return ASSIGNMENTS.filter((a) => a.classId === classId);
}

export const SQL_ERROR_GUIDE = [
  {
    error: "Incorrect syntax near '...'",
    cause: 'Viết sai cú pháp SQL (thiếu dấu phẩy, mở/đóng ngoặc không khớp, viết sai từ khóa SELECT, FROM...).',
    fix: 'Kiểm tra kỹ vị trí dòng báo lỗi, các từ khóa và đảm bảo dấu ngoặc đơn () được đóng đầy đủ.',
  },
  {
    error: "Invalid object name 'TênBảng'",
    cause: 'Tên bảng không tồn tại trong đề bài hoặc viết sai chính tả tên bảng.',
    fix: 'Mở thẻ Lược đồ để xem lại chính xác tên các bảng trong bài.',
  },
  {
    error: "Invalid column name 'TênCột'",
    cause: 'Tên cột không có trong bảng hoặc viết sai tên đại diện (alias) của bảng.',
    fix: 'Xem lại tên cột. Nếu đặt tên đại diện cho bảng (ví dụ: KHACHHANG k), hãy gõ k.TenCot.',
  },
  {
    error: 'Conversion failed when converting...',
    cause: 'Sai kiểu dữ liệu khi so sánh (ví dụ: so sánh cột số với chuỗi chữ, hoặc sai định dạng ngày tháng).',
    fix: 'Đảm bảo kiểu dữ liệu so sánh phù hợp. Chuỗi ngày tháng nên viết theo dạng YYYY-MM-DD.',
  },
  {
    error: 'Subquery returned more than 1 value',
    cause: "Câu truy vấn con đứng sau dấu '=' trả về nhiều hơn 1 dòng dữ liệu.",
    fix: "Thay dấu '=' bằng 'IN', hoặc dùng TOP 1 / điều kiện lọc để chỉ lấy ra 1 dòng duy nhất.",
  },
  {
    error: "Ambiguous column name 'TênCột'",
    cause: 'Tên cột xuất hiện ở cả 2 bảng trong câu JOIN nhưng không ghi rõ lấy từ bảng nào.',
    fix: 'Ghi rõ tên bảng hoặc tên đại diện phía trước tên cột (Ví dụ: k.MaKH thay vì chỉ gõ MaKH).',
  },
];
