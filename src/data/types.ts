export interface ColumnDef {
  name: string;
  type: string;
  pk?: boolean;
  fk?: string;
  description?: string;
}

export interface TableSchema {
  name: string;
  description?: string;
  columns: ColumnDef[];
}

export type QuestionCategory = 'ddl' | 'constraint' | 'trigger' | 'dml' | 'dql';

export interface Question {
  id: string;
  index: number;
  title: string;
  prompt: string;
  points: number;
  category: QuestionCategory;
  starterSql?: string;
  referenceSql: string;
  orderSensitive?: boolean;
  expectedTables?: string[];
  expectedKeywords?: string[];
  dmlCheckSql?: string;
  note?: string;
}

export interface Assignment {
  id: string;
  classId: string;
  title: string;
  code?: string;
  sourceNote?: string;
  type: 'exam' | 'homework';
  durationMinutes: number;
  openTime: string;
  deadline: string;
  dbName: string;
  schemaLabel: string;
  descriptionIntro: string;
  tables: TableSchema[];
  setupDdl: string;
  seedSql: string;
  questions: Question[];
  allowDiacriticFold?: boolean;
}

export interface ClassItem {
  id: string;
  name: string;
  semester: string;
  instructor: string;
  description?: string;
}

export interface SubmissionRecord {
  questionId: string;
  assignmentId: string;
  code: string;
  submittedAt: string;
  passed?: boolean;
}

export interface SchemaColumnMeta {
  name: string;
  type: string;
  pk: boolean;
}

export interface SchemaConstraintMeta {
  name: string;
  type: 'PRIMARY KEY' | 'FOREIGN KEY' | 'CHECK' | 'UNIQUE';
  detail: string;
}

export interface SchemaTriggerMeta {
  name: string;
  tableName: string;
  events: string;
  definition: string;
}

export interface StudentSchemaSnapshot {
  tables: {
    name: string;
    columns: SchemaColumnMeta[];
    constraints: SchemaConstraintMeta[];
  }[];
  triggers: SchemaTriggerMeta[];
}

export interface SqlErrorTip {
  title: string;
  cause: string;
  fix: string;
}

export interface WorkspaceResult {
  status: 'exec_success' | 'test_success' | 'test_fail' | 'exec_error';
  durationMs: number;
  isSelection: boolean;
  message: string;
  detail?: string;
  errorTip?: SqlErrorTip;
  affectedRows?: number;
  columns?: string[];
  rows?: (string | number | null)[][];
  expectedColumns?: string[];
  expectedRows?: (string | number | null)[][];
  warning?: string;
}
