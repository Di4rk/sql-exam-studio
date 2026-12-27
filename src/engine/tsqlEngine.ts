import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import type {
  Assignment,
  Question,
  SchemaConstraintMeta,
  SchemaTriggerMeta,
  SqlErrorTip,
  StudentSchemaSnapshot,
  WorkspaceResult,
} from '../data/types';

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

export function getSqlJs(wasmPath = '/sql-wasm.wasm'): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs({
      locateFile: () => wasmPath,
    }).catch((err) => {
      sqlJsPromise = null;
      throw err;
    });
  }
  return sqlJsPromise;
}

export function foldVietnamese(text: string): string {
  return text
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function stripSqlComments(sql: string): string {
  let out = '';
  let i = 0;
  let inStr = false;
  while (i < sql.length) {
    const ch = sql[i];
    const next = sql[i + 1];
    if (inStr) {
      out += ch;
      if (ch === "'" && next === "'") {
        out += next;
        i += 2;
        continue;
      }
      if (ch === "'") inStr = false;
      i++;
      continue;
    }
    if (ch === "'") {
      inStr = true;
      out += ch;
      i++;
      continue;
    }
    if (ch === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) i++;
      i += 2;
      out += ' ';
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function transformStringLiterals(
  sql: string,
  options: { foldDiacritics?: boolean; dmyDates?: boolean }
): string {
  let out = '';
  let i = 0;
  while (i < sql.length) {
    const ch = sql[i];
    if (
      (ch === 'N' || ch === 'n') &&
      sql[i + 1] === "'" &&
      (i === 0 || !/[A-Za-z0-9_]/.test(sql[i - 1]))
    ) {
      i++; // skip N prefix
      continue;
    }
    if (ch === "'") {
      let lit = '';
      i++;
      while (i < sql.length) {
        if (sql[i] === "'" && sql[i + 1] === "'") {
          lit += "''";
          i += 2;
        } else if (sql[i] === "'") {
          i++;
          break;
        } else {
          lit += sql[i];
          i++;
        }
      }
      let processed = lit;
      if (options.dmyDates || /^\d{1,2}\/\d{1,2}\/\d{4}$/.test(processed)) {
        const m = processed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
        if (m) {
          const day = Number(m[1]);
          const month = Number(m[2]);
          const year = m[3];
          // Only swap if clearly DMY or DMY mode active and month <= 12
          if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
            processed = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          }
        }
      }
      if (options.foldDiacritics) {
        processed = foldVietnamese(processed);
      }
      out += `'${processed}'`;
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function findMatchingParen(sql: string, openIdx: number): number {
  let depth = 0;
  let inStr = false;
  for (let i = openIdx; i < sql.length; i++) {
    const ch = sql[i];
    if (inStr) {
      if (ch === "'" && sql[i + 1] === "'") {
        i++;
      } else if (ch === "'") {
        inStr = false;
      }
      continue;
    }
    if (ch === "'") {
      inStr = true;
    } else if (ch === '(') {
      depth++;
    } else if (ch === ')') {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function replaceFunctionCall(
  sql: string,
  fnName: string,
  replacer: (args: string[]) => string
): string {
  const regex = new RegExp(`\\b${fnName}\\s*\\(`, 'gi');
  let result = sql;
  let safety = 0;
  while (safety < 100) {
    safety++;
    regex.lastIndex = 0;
    let match: RegExpExecArray | null = null;
    while ((match = regex.exec(result)) !== null) {
      // Ensure match is not inside a string literal
      const prefix = result.slice(0, match.index);
      const quoteCount = (prefix.match(/'/g) || []).length;
      if (quoteCount % 2 === 1) continue;
      break;
    }
    if (!match) break;

    const openIdx = result.indexOf('(', match.index);
    const closeIdx = findMatchingParen(result, openIdx);
    if (closeIdx === -1) break;

    const inner = result.slice(openIdx + 1, closeIdx);
    // Split top-level commas inside inner
    const args: string[] = [];
    let cur = '';
    let depth = 0;
    let inStr = false;
    for (let i = 0; i < inner.length; i++) {
      const ch = inner[i];
      if (inStr) {
        cur += ch;
        if (ch === "'" && inner[i + 1] === "'") {
          cur += inner[++i];
        } else if (ch === "'") {
          inStr = false;
        }
        continue;
      }
      if (ch === "'") {
        inStr = true;
        cur += ch;
      } else if (ch === '(') {
        depth++;
        cur += ch;
      } else if (ch === ')') {
        depth--;
        cur += ch;
      } else if (ch === ',' && depth === 0) {
        args.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
    if (cur.trim() || args.length > 0) args.push(cur.trim());

    const replacement = replacer(args);
    result = result.slice(0, match.index) + replacement + result.slice(closeIdx + 1);
  }
  return result;
}

function findTopLevelKeyword(sql: string, startIdx: number, endIdx: number, keywordRegex: RegExp): number {
  let depth = 0;
  let inStr = false;
  for (let i = startIdx; i < endIdx; i++) {
    const ch = sql[i];
    if (inStr) {
      if (ch === "'" && sql[i + 1] === "'") i++;
      else if (ch === "'") inStr = false;
      continue;
    }
    if (ch === "'") {
      inStr = true;
      continue;
    }
    if (ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')') {
      if (depth === 0) return -1;
      depth--;
      continue;
    }
    if (depth === 0) {
      const slice = sql.slice(i, endIdx);
      const m = keywordRegex.exec(slice);
      if (m && m.index === 0) {
        if (i === 0 || !/[A-Za-z0-9_]/.test(sql[i - 1])) {
          return i;
        }
      }
    }
  }
  return -1;
}

function findSelectBlockEnd(sql: string, fromIdx: number): number {
  let depth = 0;
  let inStr = false;
  for (let i = fromIdx; i < sql.length; i++) {
    const ch = sql[i];
    if (inStr) {
      if (ch === "'" && sql[i + 1] === "'") i++;
      else if (ch === "'") inStr = false;
      continue;
    }
    if (ch === "'") {
      inStr = true;
      continue;
    }
    if (ch === '(') {
      depth++;
      continue;
    }
    if (ch === ')') {
      if (depth === 0) return i;
      depth--;
      continue;
    }
    if (depth === 0) {
      if (ch === ';') return i;
      const tail = sql.slice(i);
      if (
        (i === 0 || !/[A-Za-z0-9_]/.test(sql[i - 1])) &&
        /^(UNION|INTERSECT|EXCEPT)\b/i.test(tail)
      ) {
        return i;
      }
    }
  }
  return sql.length;
}

function splitTopLevelCommas(str: string): string[] {
  const parts: string[] = [];
  let cur = '';
  let depth = 0;
  let inStr = false;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (inStr) {
      cur += ch;
      if (ch === "'" && str[i + 1] === "'") {
        cur += str[++i];
      } else if (ch === "'") {
        inStr = false;
      }
      continue;
    }
    if (ch === "'") {
      inStr = true;
      cur += ch;
    } else if (ch === '(') {
      depth++;
      cur += ch;
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
      cur += ch;
    } else if (ch === ',' && depth === 0) {
      if (cur.trim()) parts.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur.trim());
  return parts;
}

interface ParsedSelectItem {
  raw: string;
  expr: string;
  alias: string;
  needsInnerAlias: boolean;
}

const SQL_NON_ALIAS_KEYWORDS = new Set([
  'END', 'NULL', 'TRUE', 'FALSE', 'ASC', 'DESC', 'AND', 'OR', 'NOT',
  'IS', 'IN', 'LIKE', 'BETWEEN', 'ELSE', 'THEN', 'WHEN', 'CASE',
]);

function unquoteIdent(ident: string): string {
  const t = ident.trim();
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith('[') && t.endsWith(']'))) {
    return t.slice(1, -1).replace(/""/g, '"');
  }
  return t;
}

function quoteIdent(ident: string): string {
  return `"${ident.replace(/"/g, '""')}"`;
}

function parseSelectItems(selectCols: string): { hasStar: boolean; items: ParsedSelectItem[] } {
  const parts = splitTopLevelCommas(selectCols);
  let hasStar = false;
  const items: ParsedSelectItem[] = [];

  for (const raw of parts) {
    const trimmed = raw.trim();
    if (trimmed === '*' || /\.\*$/.test(trimmed)) {
      hasStar = true;
      items.push({ raw: trimmed, expr: trimmed, alias: trimmed, needsInnerAlias: false });
      continue;
    }

    // Explicit AS alias (plain, double-quoted, or bracketed)
    let depth = 0;
    let inStr = false;
    let asIdx = -1;
    let asLen = 0;
    for (let i = 0; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (inStr) {
        if (ch === "'" && trimmed[i + 1] === "'") i++;
        else if (ch === "'") inStr = false;
        continue;
      }
      if (ch === "'") inStr = true;
      else if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      else if (depth === 0) {
        const m = /^\s+AS\s+/i.exec(trimmed.slice(i));
        if (m) {
          asIdx = i;
          asLen = m[0].length;
        }
      }
    }

    if (asIdx !== -1) {
      const expr = trimmed.slice(0, asIdx).trim();
      const alias = unquoteIdent(trimmed.slice(asIdx + asLen));
      items.push({ raw: trimmed, expr, alias, needsInnerAlias: false });
      continue;
    }

    // Simple column or table.column
    const simpleCol = trimmed.match(/^(?:[A-Za-z0-9_[\]"]+\.)?([A-Za-z_][A-Za-z0-9_]*|"[^"]+"|\[[^\]]+\])$/);
    if (simpleCol) {
      const alias = unquoteIdent(simpleCol[1]);
      items.push({ raw: trimmed, expr: trimmed, alias, needsInnerAlias: false });
      continue;
    }

    // Implicit trailing alias: <expr> <alias>
    const implicitMatch = trimmed.match(/^([\s\S]+?)\s+([A-Za-z_][A-Za-z0-9_]*|"[^"]+"|\[[^\]]+\])$/);
    if (implicitMatch) {
      const expr = implicitMatch[1].trim();
      const candAliasRaw = implicitMatch[2];
      const candAlias = unquoteIdent(candAliasRaw);
      const isQuoted = candAliasRaw.startsWith('"') || candAliasRaw.startsWith('[');
      const lastWordMatch = expr.match(/([A-Za-z_][A-Za-z0-9_]*)$/);
      const exprEndsWithKeyword = lastWordMatch
        ? SQL_NON_ALIAS_KEYWORDS.has(lastWordMatch[1].toUpperCase())
        : false;
      const exprEndsWithOp = /[+\-*/%=<>!(,]$/.test(expr);
      if (
        (isQuoted || !SQL_NON_ALIAS_KEYWORDS.has(candAlias.toUpperCase())) &&
        !exprEndsWithOp &&
        !exprEndsWithKeyword
      ) {
        items.push({ raw: trimmed, expr, alias: candAlias, needsInnerAlias: false });
        continue;
      }
    }

    items.push({ raw: trimmed, expr: trimmed, alias: trimmed, needsInnerAlias: true });
  }

  return { hasStar, items };
}

function resolveOrderByClause(
  orderClause: string,
  items: ParsedSelectItem[],
  forOuterDistinct: boolean
): string {
  const parts = splitTopLevelCommas(orderClause);
  return parts
    .map((part) => {
      const m = part.trim().match(
        /^([\s\S]*?)(\s+(?:ASC|DESC))?(\s+NULLS\s+(?:FIRST|LAST))?$/i
      );
      const base = (m ? m[1] : part).trim();
      const dir = m?.[2] ?? '';
      const nulls = m?.[3] ?? '';

      // Positional column index (e.g. ORDER BY 2 DESC)
      if (/^[1-9]\d*$/.test(base)) {
        const idx = Number(base) - 1;
        if (idx >= 0 && idx < items.length) {
          const it = items[idx];
          const target = forOuterDistinct ? quoteIdent(it.alias) : `(${it.expr})`;
          return `${target}${dir}${nulls}`;
        }
      }

      // Identifier matching a select alias (e.g. ORDER BY SoDon DESC)
      if (/^([A-Za-z_][A-Za-z0-9_]*|"[^"]+"|\[[^\]]+\])$/.test(base)) {
        const key = unquoteIdent(base).toUpperCase();
        const found = items.find((it) => it.alias.toUpperCase() === key);
        if (found) {
          if (forOuterDistinct) {
            return `${quoteIdent(found.alias)}${dir}${nulls}`;
          }
          if (found.expr.toUpperCase() !== base.toUpperCase()) {
            return `(${found.expr})${dir}${nulls}`;
          }
        }
      }

      // Qualified tbl.col in DISTINCT outer rank
      if (forOuterDistinct) {
        const upperBase = base.toUpperCase();
        const tailCol = base.includes('.') ? unquoteIdent(base.split('.').pop() || '').toUpperCase() : upperBase;
        const found = items.find(
          (it) => it.expr.toUpperCase() === upperBase || it.alias.toUpperCase() === tailCol
        );
        if (found) {
          return `${quoteIdent(found.alias)}${dir}${nulls}`;
        }
      }

      return `${base}${dir}${nulls}`;
    })
    .join(', ');
}

function transformTopClauses(sql: string): string {
  let out = sql;
  let safety = 0;
  while (safety < 30) {
    safety++;
    let match: RegExpExecArray | null = null;
    const globalRegex = /\bSELECT\s+(DISTINCT\s+)?TOP\s*(?:\(\s*(\d+)\s*\)|(\d+))\s+(WITH\s+TIES\s+)?/gi;
    while ((match = globalRegex.exec(out)) !== null) {
      const prefix = out.slice(0, match.index);
      const quoteCount = (prefix.match(/'/g) || []).length;
      if (quoteCount % 2 === 1) continue;
      break;
    }
    if (!match) break;

    const selectStart = match.index;
    const hasDistinct = Boolean(match[1]);
    const topN = Number(match[2] ?? match[3]);
    const withTies = Boolean(match[4]);
    const afterTop = selectStart + match[0].length;
    const blockEnd = findSelectBlockEnd(out, afterTop);
    const body = out.slice(afterTop, blockEnd);

    if (!withTies) {
      const rebuilt = `SELECT ${hasDistinct ? 'DISTINCT ' : ''}${body.trim()} LIMIT ${topN}`;
      out = out.slice(0, selectStart) + rebuilt + out.slice(blockEnd);
    } else {
      const orderIdxRel = findTopLevelKeyword(body, 0, body.length, /^ORDER\s+BY\b/i);
      if (orderIdxRel === -1) {
        const rebuilt = `SELECT ${hasDistinct ? 'DISTINCT ' : ''}${body.trim()} LIMIT ${topN}`;
        out = out.slice(0, selectStart) + rebuilt + out.slice(blockEnd);
      } else {
        const mainBeforeOrder = body.slice(0, orderIdxRel).trim();
        const orderClause = body.slice(orderIdxRel).replace(/^ORDER\s+BY\s+/i, '').trim();
        const fromIdxRel = findTopLevelKeyword(mainBeforeOrder, 0, mainBeforeOrder.length, /^FROM\b/i);
        if (fromIdxRel === -1) {
          const rebuilt = `SELECT ${hasDistinct ? 'DISTINCT ' : ''}${body.trim()} LIMIT ${topN}`;
          out = out.slice(0, selectStart) + rebuilt + out.slice(blockEnd);
        } else {
          const selectCols = mainBeforeOrder.slice(0, fromIdxRel).trim();
          const fromToEnd = mainBeforeOrder.slice(fromIdxRel).trim();
          const parsed = parseSelectItems(selectCols);
          const useExplicitCols = !parsed.hasStar && parsed.items.length > 0;
          const outerCols = useExplicitCols
            ? parsed.items.map((it) => quoteIdent(it.alias)).join(', ')
            : '*';
          const innerSelectCols = useExplicitCols
            ? parsed.items
                .map((it) => (it.needsInnerAlias ? `${it.expr} AS ${quoteIdent(it.alias)}` : it.raw))
                .join(', ')
            : selectCols;

          let rebuilt: string;
          if (hasDistinct) {
            const resolvedOrder = resolveOrderByClause(orderClause, parsed.items, true);
            rebuilt = `SELECT ${outerCols} FROM (SELECT *, RANK() OVER (ORDER BY ${resolvedOrder}) AS __rowrank FROM (SELECT DISTINCT ${innerSelectCols} ${fromToEnd})) WHERE __rowrank <= ${topN} ORDER BY __rowrank`;
          } else {
            const resolvedOrder = resolveOrderByClause(orderClause, parsed.items, false);
            rebuilt = `SELECT ${outerCols} FROM (SELECT ${innerSelectCols}, RANK() OVER (ORDER BY ${resolvedOrder}) AS __rowrank ${fromToEnd}) WHERE __rowrank <= ${topN} ORDER BY __rowrank`;
          }
          out = out.slice(0, selectStart) + rebuilt + out.slice(blockEnd);
        }
      }
    }
  }
  return out;
}

export function transpileTSql(
  rawSql: string,
  options: { foldDiacritics?: boolean } = {}
): string {
  let sql = stripSqlComments(rawSql).trim();
  const hasDmy = /\bSET\s+DATEFORMAT\s+DMY\b/i.test(sql);

  // Remove SET DATEFORMAT / SET NOCOUNT statements
  sql = sql.replace(/\bSET\s+DATEFORMAT\s+[A-Za-z]+\s*;?/gi, '');
  sql = sql.replace(/\bSET\s+NOCOUNT\s+(ON|OFF)\s*;?/gi, '');
  // Replace standalone GO batch separators with semicolons
  sql = sql.replace(/^\s*GO\s*$/gim, ';');

  sql = transformStringLiterals(sql, {
    foldDiacritics: options.foldDiacritics,
    dmyDates: hasDmy,
  });

  // T-SQL data types -> SQLite affinity types
  sql = sql.replace(/\bSMALLDATETIME\b/gi, 'TEXT');
  sql = sql.replace(/\bDATETIME2?\b/gi, 'TEXT');
  sql = sql.replace(/\bMONEY\b/gi, 'REAL');
  sql = sql.replace(/\bSMALLMONEY\b/gi, 'REAL');
  sql = sql.replace(/\bTINYINT\b/gi, 'INTEGER');
  sql = sql.replace(/\bSMALLINT\b/gi, 'INTEGER');
  sql = sql.replace(/\bBIGINT\b/gi, 'INTEGER');
  sql = sql.replace(/\bBIT\b/gi, 'INTEGER');
  sql = sql.replace(/\bNVARCHAR\s*\(/gi, 'VARCHAR(');
  sql = sql.replace(/\bNCHAR\s*\(/gi, 'CHAR(');
  sql = sql.replace(/\bIDENTITY\s*\(\s*\d+\s*,\s*\d+\s*\)/gi, '');

  // Functions
  sql = sql.replace(/\bGETDATE\s*\(\s*\)/gi, "date('now')");
  sql = replaceFunctionCall(sql, 'ISNULL', (args) => `IFNULL(${args.join(', ')})`);
  sql = replaceFunctionCall(sql, 'LEN', (args) => `LENGTH(${args[0] || ''})`);
  sql = replaceFunctionCall(sql, 'CHARINDEX', (args) =>
    args.length >= 2 ? `INSTR(${args[1]}, ${args[0]})` : `INSTR(${args.join(', ')})`
  );
  sql = replaceFunctionCall(sql, 'SUBSTRING', (args) => `SUBSTR(${args.join(', ')})`);
  sql = replaceFunctionCall(sql, 'LEFT', (args) =>
    args.length >= 2 ? `SUBSTR(${args[0]}, 1, ${args[1]})` : `SUBSTR(${args.join(', ')})`
  );
  sql = replaceFunctionCall(sql, 'RIGHT', (args) =>
    args.length >= 2 ? `SUBSTR(${args[0]}, -(${args[1]}))` : `SUBSTR(${args.join(', ')})`
  );
  sql = replaceFunctionCall(
    sql,
    'YEAR',
    (args) => `CAST(strftime('%Y', ${args[0] || "''"}) AS INTEGER)`
  );
  sql = replaceFunctionCall(
    sql,
    'MONTH',
    (args) => `CAST(strftime('%m', ${args[0] || "''"}) AS INTEGER)`
  );
  sql = replaceFunctionCall(
    sql,
    'DAY',
    (args) => `CAST(strftime('%d', ${args[0] || "''"}) AS INTEGER)`
  );
  sql = replaceFunctionCall(sql, 'DATEPART', (args) => {
    const part = (args[0] || '').trim().toUpperCase();
    const expr = args[1] || "''";
    if (part === 'QUARTER' || part === 'QQ' || part === 'Q') {
      return `((CAST(strftime('%m', ${expr}) AS INTEGER) - 1) / 3 + 1)`;
    }
    if (part === 'YEAR' || part === 'YY' || part === 'YYYY') {
      return `CAST(strftime('%Y', ${expr}) AS INTEGER)`;
    }
    if (part === 'MONTH' || part === 'MM' || part === 'M') {
      return `CAST(strftime('%m', ${expr}) AS INTEGER)`;
    }
    if (part === 'DAY' || part === 'DD' || part === 'D') {
      return `CAST(strftime('%d', ${expr}) AS INTEGER)`;
    }
    return `DATEPART(${args.join(', ')})`;
  });
  sql = replaceFunctionCall(sql, 'DATEDIFF', (args) => {
    const part = (args[0] || '').trim().toUpperCase();
    const startExpr = args[1] || "''";
    const endExpr = args[2] || "''";
    if (part === 'DAY' || part === 'DD' || part === 'D') {
      return `CAST(julianday(${endExpr}) - julianday(${startExpr}) AS INTEGER)`;
    }
    if (part === 'YEAR' || part === 'YY' || part === 'YYYY') {
      return `(CAST(strftime('%Y', ${endExpr}) AS INTEGER) - CAST(strftime('%Y', ${startExpr}) AS INTEGER))`;
    }
    if (part === 'MONTH' || part === 'MM' || part === 'M') {
      return `((CAST(strftime('%Y', ${endExpr}) AS INTEGER) - CAST(strftime('%Y', ${startExpr}) AS INTEGER)) * 12 + (CAST(strftime('%m', ${endExpr}) AS INTEGER) - CAST(strftime('%m', ${startExpr}) AS INTEGER)))`;
    }
    return `DATEDIFF(${args.join(', ')})`;
  });
  sql = replaceFunctionCall(sql, 'DATEADD', (args) => {
    const part = (args[0] || '').trim().toUpperCase();
    const nExpr = args[1] || '0';
    const dateExpr = args[2] || "''";
    if (part === 'DAY' || part === 'DD' || part === 'D') {
      return `date(${dateExpr}, (${nExpr}) || ' days')`;
    }
    if (part === 'MONTH' || part === 'MM' || part === 'M') {
      return `date(${dateExpr}, (${nExpr}) || ' months')`;
    }
    if (part === 'YEAR' || part === 'YY' || part === 'YYYY') {
      return `date(${dateExpr}, (${nExpr}) || ' years')`;
    }
    return `DATEADD(${args.join(', ')})`;
  });

  // Transform TOP N / TOP N WITH TIES
  sql = transformTopClauses(sql);

  return sql.trim();
}

export function splitSqlStatements(sql: string): string[] {
  const stmts: string[] = [];
  let cur = '';
  let inStr = false;
  let parenDepth = 0;
  let blockDepth = 0;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    const next = sql[i + 1];

    if (inStr) {
      cur += ch;
      if (ch === "'" && next === "'") {
        cur += sql[++i];
      } else if (ch === "'") {
        inStr = false;
      }
      continue;
    }

    // Skip single-line comments without counting BEGIN/END or ; inside them
    if (ch === '-' && next === '-') {
      while (i < sql.length && sql[i] !== '\n') {
        cur += sql[i++];
      }
      if (i < sql.length) cur += sql[i];
      continue;
    }

    // Skip block comments without counting BEGIN/END or ; inside them
    if (ch === '/' && next === '*') {
      cur += '/*';
      i += 2;
      while (i < sql.length && !(sql[i] === '*' && sql[i + 1] === '/')) {
        cur += sql[i++];
      }
      if (i < sql.length) {
        cur += '*/';
        i++;
      }
      continue;
    }

    if (ch === "'") {
      inStr = true;
      cur += ch;
    } else if (ch === '(') {
      parenDepth++;
      cur += ch;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      cur += ch;
    } else if (ch === ';' && parenDepth === 0 && blockDepth === 0) {
      if (cur.trim()) stmts.push(cur.trim());
      cur = '';
    } else {
      // Track BEGIN/CASE ... END blocks so semicolons inside triggers/blocks stay intact
      if (/[A-Za-z]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(sql[i - 1]))) {
        const rest = sql.slice(i);
        const wordMatch = rest.match(/^(BEGIN|CASE|END)\b/i);
        if (wordMatch) {
          const kw = wordMatch[1].toUpperCase();
          if (kw === 'BEGIN') {
            if (!/^BEGIN\s+(?:TRAN|TRANSACTION|DISTRIBUTED)\b/i.test(rest)) {
              blockDepth++;
            }
          } else if (kw === 'CASE') {
            blockDepth++;
          } else if (kw === 'END') {
            blockDepth = Math.max(0, blockDepth - 1);
          }
        }
      }
      cur += ch;
    }
  }
  if (cur.trim()) stmts.push(cur.trim());
  return stmts;
}

export function mapSqlError(rawError: string): SqlErrorTip {
  const msg = rawError || '';
  if (/syntax error/i.test(msg)) {
    return {
      title: 'Lỗi cú pháp SQL (Syntax Error)',
      cause: 'Viết sai cú pháp SQL (thiếu dấu phẩy, mở/đóng ngoặc không khớp, hoặc sai từ khóa SELECT, FROM...).',
      fix: 'Kiểm tra kỹ vị trí báo lỗi, từ khóa SQL và đảm bảo dấu ngoặc đơn () được đóng đầy đủ.',
    };
  }
  if (/no such table/i.test(msg)) {
    return {
      title: 'Không tìm thấy bảng (Invalid object name)',
      cause: 'Tên bảng không tồn tại trong đề bài hoặc viết sai chính tả tên bảng.',
      fix: 'Mở thẻ Lược đồ để kiểm tra chính xác tên các bảng trong đề (ví dụ: KHACHHANG, PHONG, DATPHONG...).',
    };
  }
  if (/no such column/i.test(msg)) {
    return {
      title: 'Không tìm thấy cột (Invalid column name)',
      cause: 'Tên cột không có trong bảng hoặc viết sai bí danh (alias) của bảng.',
      fix: 'Kiểm tra lại tên cột ở thẻ Lược đồ. Nếu dùng alias (ví dụ: KHACHHANG k), hãy viết đúng k.TenCot.',
    };
  }
  if (/ambiguous column name/i.test(msg)) {
    return {
      title: 'Tên cột bị trùng khi JOIN (Ambiguous column name)',
      cause: 'Tên cột xuất hiện ở cả 2 bảng trong câu JOIN nhưng chưa ghi rõ lấy từ bảng nào.',
      fix: 'Ghi rõ tên bảng hoặc alias phía trước tên cột (ví dụ: d.MaDatPhong thay vì chỉ viết MaDatPhong).',
    };
  }
  if (/more than 1 value|scalar subquery/i.test(msg)) {
    return {
      title: 'Subquery trả về nhiều hơn 1 dòng',
      cause: 'Câu truy vấn con đứng sau dấu "=" trả về nhiều hơn 1 dòng dữ liệu.',
      fix: 'Thay "=" bằng "IN", hoặc thêm điều kiện / TOP 1 trong truy vấn con để chỉ trả về 1 giá trị.',
    };
  }
  return {
    title: 'Lỗi thực thi SQL',
    cause: msg,
    fix: 'Kiểm tra lại tên bảng, tên cột, kiểu dữ liệu ngày tháng (YYYY-MM-DD) và điều kiện JOIN.',
  };
}

function normalizeCell(val: unknown): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') {
    return Number.isInteger(val) ? String(val) : Number(val.toFixed(4)).toString();
  }
  return String(val).trim();
}

function cleanExecResult(res: { columns: string[]; values: unknown[][] }): {
  columns: string[];
  rows: (string | number | null)[][];
} {
  const dropIdx = res.columns.findIndex((c) => c === '__rowrank');
  if (dropIdx === -1) {
    return {
      columns: res.columns,
      rows: res.values.map((r) => r.map((v) => (v === undefined ? null : (v as string | number | null)))),
    };
  }
  return {
    columns: res.columns.filter((_, i) => i !== dropIdx),
    rows: res.values.map((r) =>
      r.filter((_, i) => i !== dropIdx).map((v) => (v === undefined ? null : (v as string | number | null)))
    ),
  };
}

function compareResults(
  actualCols: string[],
  actualRows: (string | number | null)[][],
  expectedCols: string[],
  expectedRows: (string | number | null)[][],
  orderSensitive: boolean
): { matched: boolean; reason?: string; warning?: string } {
  if (actualCols.length !== expectedCols.length) {
    return {
      matched: false,
      reason: `Số lượng cột chưa khớp (cần ${expectedCols.length} cột: ${expectedCols.join(', ')}; kết quả của bạn có ${actualCols.length} cột).`,
    };
  }

  let caseWarning: string | undefined;
  for (let i = 0; i < expectedCols.length; i++) {
    const a = actualCols[i];
    const e = expectedCols[i];
    if (a !== e) {
      if (a.toLowerCase() === e.toLowerCase()) {
        caseWarning = `Lưu ý tên cột phân biệt hoa/thường: bạn trả về "${a}", đề yêu cầu "${e}".`;
      } else {
        return {
          matched: false,
          reason: `Tên hoặc thứ tự cột chưa khớp tại vị trí ${i + 1}: cần "${e}", kết quả của bạn là "${a}".`,
        };
      }
    }
  }

  if (actualRows.length !== expectedRows.length) {
    return {
      matched: false,
      reason: `Số dòng chưa khớp: cần ${expectedRows.length} dòng, truy vấn của bạn trả về ${actualRows.length} dòng.`,
      warning: caseWarning,
    };
  }

  const normActual = actualRows.map((r) => r.map(normalizeCell).join('\u0001'));
  const normExpected = expectedRows.map((r) => r.map(normalizeCell).join('\u0001'));

  if (!orderSensitive) {
    normActual.sort();
    normExpected.sort();
  }

  for (let i = 0; i < normActual.length; i++) {
    if (normActual[i] !== normExpected[i]) {
      return {
        matched: false,
        reason: orderSensitive
          ? `Thứ tự hoặc giá trị dòng thứ ${i + 1} chưa khớp với đáp án mong đợi.`
          : `Dữ liệu trả về chưa khớp với đáp án mong đợi.`,
        warning: caseWarning,
      };
    }
  }

  return { matched: true, warning: caseWarning };
}

export class AssignmentRuntime {
  private SQL: SqlJsStatic;
  private studentDb: Database;
  private virtualConstraints = new Map<string, SchemaConstraintMeta[]>();
  private virtualTriggers: SchemaTriggerMeta[] = [];
  private alteredColumnTypes = new Map<string, string>();
  private droppedColumns = new Map<string, Set<string>>();

  constructor(SQL: SqlJsStatic) {
    this.SQL = SQL;
    this.studentDb = new this.SQL.Database();
    this.studentDb.run('PRAGMA foreign_keys = ON;');
  }

  resetStudentDb() {
    this.studentDb.close();
    this.studentDb = new this.SQL.Database();
    this.studentDb.run('PRAGMA foreign_keys = ON;');
    this.virtualConstraints.clear();
    this.virtualTriggers = [];
    this.alteredColumnTypes.clear();
    this.droppedColumns.clear();
  }

  dispose() {
    this.studentDb.close();
  }

  getStudentSchema(): StudentSchemaSnapshot {
    const tablesRes = this.studentDb.exec(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid;"
    );
    const tableNames: string[] = tablesRes[0]?.values.map((v) => String(v[0])) ?? [];

    const tables = tableNames.map((tableName) => {
      const infoRes = this.studentDb.exec(`PRAGMA table_info("${tableName}");`);
      const dropped = this.droppedColumns.get(tableName.toUpperCase()) ?? new Set<string>();
      const columns = (infoRes[0]?.values ?? [])
        .filter((row) => !dropped.has(String(row[1]).toUpperCase()))
        .map((row) => {
          const colName = String(row[1]);
          const key = `${tableName.toUpperCase()}.${colName.toUpperCase()}`;
          return {
            name: colName,
            type: this.alteredColumnTypes.get(key) ?? String(row[2] || 'TEXT'),
            pk: Number(row[5]) > 0,
          };
        });

      const constraints: SchemaConstraintMeta[] = [];
      const pkCols = columns.filter((c) => c.pk).map((c) => c.name);
      if (pkCols.length > 0) {
        constraints.push({
          name: `PK_${tableName}`,
          type: 'PRIMARY KEY',
          detail: pkCols.join(', '),
        });
      }

      const fkRes = this.studentDb.exec(`PRAGMA foreign_key_list("${tableName}");`);
      for (const fk of fkRes[0]?.values ?? []) {
        constraints.push({
          name: `FK_${tableName}_${String(fk[2])}`,
          type: 'FOREIGN KEY',
          detail: `(${String(fk[3])}) -> ${String(fk[2])}(${String(fk[4])})`,
        });
      }

      const extra = this.virtualConstraints.get(tableName.toUpperCase()) ?? [];
      constraints.push(...extra);

      return { name: tableName, columns, constraints };
    });

    return {
      tables,
      triggers: [...this.virtualTriggers],
    };
  }

  private createInstructorDb(assignment: Assignment): Database {
    const db = new this.SQL.Database();
    db.run(assignment.setupDdl);
    db.run(assignment.seedSql);
    return db;
  }

  private executeDdlStatement(stmt: string, assignment?: Assignment): { warning?: string } {
    const trimmed = stmt.trim();
    const effective = stripSqlComments(trimmed).trim();
    if (!effective) return {};

    // Handle CREATE/USE/DROP DATABASE gracefully
    if (/^\s*(CREATE|USE|ALTER|DROP)\s+DATABASE\b/i.test(effective)) {
      return {
        warning:
          'Lưu ý: Môi trường thực hành đã cấp sẵn CSDL riêng cho từng đề nên không cần CREATE/USE DATABASE. Trình chạy đã tự bỏ qua lệnh này.',
      };
    }

    // Handle CREATE TRIGGER (T-SQL syntax)
    const trigMatch = effective.match(
      /^\s*CREATE\s+(?:OR\s+ALTER\s+)?TRIGGER\s+([A-Za-z0-9_[\]]+)\s+ON\s+([A-Za-z0-9_[\]]+)\s+(?:FOR|AFTER|INSTEAD\s+OF)\s+([A-Za-z0-9_,\s]+?)\s+AS\b/i
    );
    if (trigMatch) {
      const name = trigMatch[1].replace(/[\[\]]/g, '');
      const tableName = trigMatch[2].replace(/[\[\]]/g, '');
      const events = trigMatch[3].replace(/\s+/g, ' ').trim().toUpperCase();
      this.virtualTriggers = [
        ...this.virtualTriggers.filter((t) => t.name.toUpperCase() !== name.toUpperCase()),
        { name, tableName, events, definition: trimmed },
      ];
      return {};
    }

    // Handle ALTER TABLE ... ALTER COLUMN ...
    const alterColMatch = effective.match(
      /^\s*ALTER\s+TABLE\s+([A-Za-z0-9_[\]]+)\s+ALTER\s+COLUMN\s+([A-Za-z0-9_[\]]+)\s+(.+)$/i
    );
    if (alterColMatch) {
      const tbl = alterColMatch[1].replace(/[\[\]]/g, '').toUpperCase();
      const col = alterColMatch[2].replace(/[\[\]]/g, '').toUpperCase();
      const newType = alterColMatch[3].trim();
      this.alteredColumnTypes.set(`${tbl}.${col}`, newType);
      return {};
    }

    // Handle ALTER TABLE ... ADD CONSTRAINT ... CHECK / FK / PK / UNIQUE
    const addConstraintMatch = effective.match(
      /^\s*ALTER\s+TABLE\s+([A-Za-z0-9_[\]]+)\s+ADD\s+(?:CONSTRAINT\s+([A-Za-z0-9_[\]]+)\s+)?(CHECK|FOREIGN\s+KEY|PRIMARY\s+KEY|UNIQUE)\s*(.+)$/i
    );
    if (addConstraintMatch) {
      const tbl = addConstraintMatch[1].replace(/[\[\]]/g, '').toUpperCase();
      const cname = (addConstraintMatch[2] || `CK_${tbl}_${Date.now()}`).replace(/[\[\]]/g, '');
      const ctype = addConstraintMatch[3].toUpperCase().replace(/\s+/g, ' ') as SchemaConstraintMeta['type'];
      const detail = addConstraintMatch[4].trim();
      const list = (this.virtualConstraints.get(tbl) ?? []).filter(
        (c) =>
          c.name.toUpperCase() !== cname.toUpperCase() &&
          !(c.type === ctype && c.detail.toUpperCase() === detail.toUpperCase())
      );
      list.push({ name: cname, type: ctype, detail });
      this.virtualConstraints.set(tbl, list);
      return {};
    }

    // Seed studentDb from assignment schema if jumping straight to ALTER TABLE before running CREATE TABLE
    const alterTableMatch = effective.match(/^\s*ALTER\s+TABLE\s+([A-Za-z0-9_[\]]+)\b/i);
    if (alterTableMatch && assignment) {
      const existing = this.studentDb.exec(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"
      );
      const count = existing[0]?.values.length ?? 0;
      if (count === 0) {
        this.studentDb.run(assignment.setupDdl);
      }
    }

    // Handle ALTER TABLE ... ADD [COLUMN] <col> <type> idempotently
    const addColMatch = effective.match(
      /^\s*ALTER\s+TABLE\s+([A-Za-z0-9_[\]]+)\s+ADD\s+(?:COLUMN\s+)?([A-Za-z0-9_[\]]+)\s+(.+)$/i
    );
    if (addColMatch) {
      const tbl = addColMatch[1].replace(/[\[\]]/g, '');
      const col = addColMatch[2].replace(/[\[\]]/g, '');
      const colType = addColMatch[3].trim();
      const tblUpper = tbl.toUpperCase();
      const colUpper = col.toUpperCase();
      const infoRes = this.studentDb.exec(`PRAGMA table_info("${tbl}");`);
      const alreadyExists = (infoRes[0]?.values ?? []).some(
        (row) => String(row[1]).toUpperCase() === colUpper
      );
      if (alreadyExists) {
        this.droppedColumns.get(tblUpper)?.delete(colUpper);
        this.alteredColumnTypes.set(`${tblUpper}.${colUpper}`, colType);
        return {};
      }
    }

    // Handle ALTER TABLE ... DROP COLUMN ... (in case SQLite older syntax fails or succeeds)
    const dropColMatch = effective.match(
      /^\s*ALTER\s+TABLE\s+([A-Za-z0-9_[\]]+)\s+DROP\s+COLUMN\s+([A-Za-z0-9_[\]]+)/i
    );
    if (dropColMatch) {
      const tbl = dropColMatch[1].replace(/[\[\]]/g, '');
      const col = dropColMatch[2].replace(/[\[\]]/g, '');
      try {
        this.studentDb.run(`ALTER TABLE "${tbl}" DROP COLUMN "${col}"`);
      } catch {
        const set = this.droppedColumns.get(tbl.toUpperCase()) ?? new Set<string>();
        set.add(col.toUpperCase());
        this.droppedColumns.set(tbl.toUpperCase(), set);
      }
      return {};
    }

    // Standard DDL execution on studentDb
    const transpiled = transpileTSql(trimmed, { foldDiacritics: false });
    if (transpiled) {
      this.studentDb.run(transpiled);
    }
    return {};
  }

  private extractCheckConstraint(sql: string): { tableName: string; expr: string } | null {
    const cleaned = stripSqlComments(sql);
    const re =
      /\bALTER\s+TABLE\s+([A-Za-z0-9_[\]]+)\s+ADD\s+(?:CONSTRAINT\s+[A-Za-z0-9_[\]]+\s+)?CHECK\s*\(/i;
    const match = re.exec(cleaned);
    if (!match) return null;
    const tableName = match[1].replace(/[\[\]]/g, '');
    const openIdx = match.index + match[0].length - 1;
    const closeIdx = findMatchingParen(cleaned, openIdx);
    if (closeIdx === -1) return null;
    const expr = cleaned.slice(openIdx + 1, closeIdx).trim();
    return { tableName, expr };
  }

  private parseTriggerSpec(
    sql: string
  ): { name: string; tableName: string; events: string[]; body: string } | null {
    const cleaned = stripSqlComments(sql).trim();
    const match = cleaned.match(
      /\bCREATE\s+(?:OR\s+ALTER\s+)?TRIGGER\s+([A-Za-z0-9_[\]]+)\s+ON\s+([A-Za-z0-9_[\]]+)\s+(?:FOR|AFTER|INSTEAD\s+OF)\s+([A-Za-z0-9_,\s]+?)\s+AS\b([\s\S]*)$/i
    );
    if (!match) return null;
    const name = match[1].replace(/[\[\]]/g, '');
    const tableName = match[2].replace(/[\[\]]/g, '');
    const events = match[3]
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);
    const body = match[4].trim();
    return { name, tableName, events, body };
  }

  private validateDdlQuestion(
    assignment: Assignment,
    question: Question,
    rawSql: string,
    durationMs: number,
    affectedRows: number,
    warnings: string[]
  ): WorkspaceResult {
    const warning = warnings.join(' ') || undefined;

    if (question.expectedTables && question.expectedTables.length > 0) {
      const schema = this.getStudentSchema();
      const studentTableMap = new Map(schema.tables.map((t) => [t.name.toUpperCase(), t]));
      const errors: string[] = [];

      for (const expectedTblName of question.expectedTables) {
        const spec = assignment.tables.find(
          (t) => t.name.toUpperCase() === expectedTblName.toUpperCase()
        );
        const studentTbl = studentTableMap.get(expectedTblName.toUpperCase());
        if (!studentTbl) {
          errors.push(`Thiếu bảng ${expectedTblName}`);
          continue;
        }
        if (!spec) continue;

        const studentCols = new Set(studentTbl.columns.map((c) => c.name.toUpperCase()));
        const missingCols = spec.columns
          .filter((c) => !studentCols.has(c.name.toUpperCase()))
          .map((c) => c.name);
        if (missingCols.length > 0) {
          errors.push(`Bảng ${spec.name} thiếu cột: ${missingCols.join(', ')}`);
        }

        const expectedPks = spec.columns
          .filter((c) => c.pk)
          .map((c) => c.name.toUpperCase())
          .sort();
        const studentPks = studentTbl.columns
          .filter((c) => c.pk)
          .map((c) => c.name.toUpperCase())
          .sort();
        if (
          expectedPks.length !== studentPks.length ||
          expectedPks.some((pk, idx) => pk !== studentPks[idx])
        ) {
          const prettyExp = spec.columns.filter((c) => c.pk).map((c) => c.name).join(', ');
          const prettyAct = studentTbl.columns.filter((c) => c.pk).map((c) => c.name).join(', ') || 'không có';
          errors.push(`Bảng ${spec.name} sai/thiếu khóa chính (cần: ${prettyExp}; hiện tại: ${prettyAct})`);
        }

        const fkRes = this.studentDb.exec(`PRAGMA foreign_key_list("${studentTbl.name}");`);
        const studentFks = (fkRes[0]?.values ?? []).map((row) => ({
          from: String(row[3]).toUpperCase(),
          table: String(row[2]).toUpperCase(),
        }));
        for (const col of spec.columns) {
          if (!col.fk) continue;
          const refTable = col.fk.split('(')[0].trim().toUpperCase();
          const hasFk = studentFks.some(
            (fk) => fk.from === col.name.toUpperCase() && fk.table === refTable
          );
          if (!hasFk) {
            errors.push(`Bảng ${spec.name} thiếu khóa ngoại ${col.name} -> ${col.fk}`);
          }
        }
      }

      if (errors.length > 0) {
        return {
          status: 'test_fail',
          durationMs,
          isSelection: false,
          affectedRows,
          message: 'Test thất bại',
          detail: errors.join(' | '),
          warning,
        };
      }

      return {
        status: 'test_success',
        durationMs,
        isSelection: false,
        affectedRows,
        message: 'Test thành công',
        detail: 'Lược đồ đã đủ bảng, cột, khóa chính và khóa ngoại theo đặc tả.',
        warning,
      };
    }

    // ALTER TABLE DDL questions (ADD / ALTER COLUMN / DROP COLUMN)
    if (question.expectedKeywords && question.expectedKeywords.length > 0) {
      const upper = stripSqlComments(rawSql).toUpperCase().replace(/\s+/g, ' ');
      const missing = question.expectedKeywords.filter(
        (kw) => !upper.includes(kw.toUpperCase().replace(/\s+/g, ' '))
      );
      if (missing.length > 0) {
        return {
          status: 'test_fail',
          durationMs,
          isSelection: false,
          affectedRows,
          message: 'Test thất bại',
          detail: `Thiếu thành phần bắt buộc trong câu lệnh DDL: ${missing.join(', ')}.`,
          warning,
        };
      }
    }

    return {
      status: 'test_success',
      durationMs,
      isSelection: false,
      affectedRows,
      message: 'Test thành công',
      detail: 'Câu lệnh DDL hợp lệ. Mở "Xem lược đồ của bạn" để xem cấu trúc vừa cập nhật.',
      warning,
    };
  }

  private validateCheckQuestion(
    assignment: Assignment,
    question: Question,
    rawSql: string,
    durationMs: number,
    affectedRows: number,
    warnings: string[]
  ): WorkspaceResult {
    const warning = warnings.join(' ') || undefined;
    const refCheck = this.extractCheckConstraint(question.referenceSql);
    const userCheck = this.extractCheckConstraint(rawSql);

    if (!userCheck) {
      return {
        status: 'test_fail',
        durationMs,
        isSelection: false,
        affectedRows,
        message: 'Test thất bại',
        detail: 'Chưa thấy cú pháp ALTER TABLE <Bảng> ADD [CONSTRAINT <Tên>] CHECK (<điều kiện>).',
        warning,
      };
    }

    if (!refCheck) {
      return {
        status: 'exec_success',
        durationMs,
        isSelection: false,
        affectedRows,
        message: 'Thực thi thành công',
        detail: 'Đã thêm ràng buộc CHECK vào lược đồ thực hành.',
        warning,
      };
    }

    if (userCheck.tableName.toUpperCase() !== refCheck.tableName.toUpperCase()) {
      return {
        status: 'test_fail',
        durationMs,
        isSelection: false,
        affectedRows,
        message: 'Test thất bại',
        detail: `Ràng buộc cần đặt trên bảng ${refCheck.tableName}, bạn đang đặt trên bảng ${userCheck.tableName}.`,
        warning,
      };
    }

    const fold = assignment.allowDiacriticFold ?? true;
    const userExpr = transpileTSql(userCheck.expr, { foldDiacritics: fold });
    const refExpr = transpileTSql(refCheck.expr, { foldDiacritics: fold });

    let probeDb: Database | null = null;
    try {
      probeDb = new this.SQL.Database();
      probeDb.run('PRAGMA foreign_keys = OFF;');
      probeDb.run(assignment.setupDdl);
      probeDb.run(assignment.seedSql);

      // Verify both expressions execute cleanly on seeded rows first
      try {
        probeDb.exec(`SELECT CASE WHEN (${userExpr}) = 0 THEN 0 ELSE 1 END FROM "${refCheck.tableName}";`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          status: 'test_fail',
          durationMs,
          isSelection: false,
          affectedRows,
          message: 'Test thất bại',
          detail: `Lỗi trong biểu thức CHECK: ${msg}`,
          errorTip: mapSqlError(msg),
          warning,
        };
      }

      const infoRes = probeDb.exec(`PRAGMA table_info("${refCheck.tableName}");`);
      const colInfo = (infoRes[0]?.values ?? []).map((row) => ({
        name: String(row[1]),
        type: String(row[2] || 'TEXT').toUpperCase(),
        pk: Number(row[5]) > 0,
      }));
      const pkCols = colInfo.filter((c) => c.pk).map((c) => c.name);
      const baseRes = probeDb.exec(`SELECT * FROM "${refCheck.tableName}" LIMIT 1;`);
      const baseRow: Record<string, string | number | null> = {};
      if (baseRes[0] && baseRes[0].values[0]) {
        baseRes[0].columns.forEach((colName, idx) => {
          const val = baseRes[0].values[0][idx];
          baseRow[colName] = val === undefined ? null : (val as string | number | null);
        });
      }

      const upperRefExpr = refExpr.toUpperCase();
      const referencedCols = colInfo.filter((c) =>
        new RegExp(`\\b${c.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(upperRefExpr)
      );

      // Extract numeric & string literals from reference expression for boundary probes
      const numericLiterals = Array.from(
        new Set(
          (refExpr.match(/(?<!['\w])\d+(?:\.\d+)?(?!['\w])/g) ?? [])
            .map((s) => Number(s))
            .filter((n) => Number.isFinite(n))
        )
      );
      const stringLiterals = Array.from(
        new Set(
          Array.from(refExpr.matchAll(/'((?:''|[^'])*)'/g)).map((m) => m[1].replace(/''/g, "'"))
        )
      );

      const probeRows: Record<string, string | number | null>[] = [];
      let synthIdx = 0;
      const pushProbe = (patch: Record<string, string | number | null>) => {
        synthIdx++;
        const row: Record<string, string | number | null> = { ...baseRow, ...patch };
        for (const pk of pkCols) {
          const info = colInfo.find((c) => c.name === pk);
          row[pk] =
            info && /INT|REAL|NUM|FLOAT|DOUBLE/.test(info.type)
              ? 900000 + synthIdx
              : `PRB${String(synthIdx).padStart(4, '0')}`;
        }
        probeRows.push(row);
      };

      const numericCols = referencedCols.filter((c) => /REAL|INT|NUM|FLOAT|DOUBLE/.test(c.type));
      const textCols = referencedCols.filter((c) => !/REAL|INT|NUM|FLOAT|DOUBLE/.test(c.type));
      const dateCols = textCols.filter((c) => /NGAY|DATE/i.test(c.name));

      const numCandidates = Array.from(
        new Set([
          -1,
          0,
          1,
          ...numericLiterals.flatMap((n) => [n - 1, n, n + 1]),
        ])
      );
      const strCandidates = Array.from(
        new Set([
          null,
          '',
          '__khac__',
          'khong_co_ky_tu',
          'user@example.com',
          '1234567890',
          '0912345678',
          '0312345678',
          '0812345678',
          ...stringLiterals,
        ])
      );

      // Single-column probes
      for (const nc of numericCols) {
        for (const v of numCandidates) {
          pushProbe({ [nc.name]: v });
        }
      }
      for (const tc of textCols) {
        for (const v of strCandidates) {
          pushProbe({ [tc.name]: v });
        }
      }

      // Cross-column probes (catches Deluxe AND Gia > 500000 vs Deluxe <> OR Gia > 500000)
      if (textCols.length > 0 && numericCols.length > 0) {
        for (const tc of textCols) {
          for (const sv of [null, '', '__khac__', ...stringLiterals]) {
            for (const nc of numericCols) {
              for (const nv of numCandidates) {
                pushProbe({ [tc.name]: sv, [nc.name]: nv });
              }
            }
          }
        }
      }

      // Date pair probes (catches < vs <= vs > bugs on NgayBatDau/NgayKetThuc, NgayDK/NgaySinh)
      if (dateCols.length >= 2) {
        const d1 = dateCols[0].name;
        const d2 = dateCols[1].name;
        pushProbe({ [d1]: '2025-01-01', [d2]: '2025-01-10' });
        pushProbe({ [d1]: '2025-01-10', [d2]: '2025-01-10' });
        pushProbe({ [d1]: '2025-01-20', [d2]: '2025-01-10' });
      }

      if (probeRows.length > 0 && colInfo.length > 0) {
        const allCols = colInfo.map((c) => c.name);
        const placeholders = allCols.map(() => '?').join(', ');
        const quotedCols = allCols.map((c) => `"${c}"`).join(', ');
        const insertSql = `INSERT INTO "${refCheck.tableName}" (${quotedCols}) VALUES (${placeholders});`;
        for (const r of probeRows) {
          probeDb.run(
            insertSql,
            allCols.map((c) => (r[c] === undefined ? null : r[c]))
          );
        }
      }

      const diffRes = probeDb.exec(
        `SELECT COUNT(*) FROM "${refCheck.tableName}" WHERE (CASE WHEN (${userExpr}) = 0 THEN 0 ELSE 1 END) <> (CASE WHEN (${refExpr}) = 0 THEN 0 ELSE 1 END);`
      );
      const mismatchCount = Number(diffRes[0]?.values[0]?.[0] ?? 0);

      if (mismatchCount > 0) {
        return {
          status: 'test_fail',
          durationMs,
          isSelection: false,
          affectedRows,
          message: 'Test thất bại',
          detail: `Biểu thức CHECK chưa khớp logic đề bài (lệch ở ${mismatchCount} ca kiểm thử). Kiểm tra lại điều kiện AND/OR, dấu >, >=, LIKE hoặc trường hợp NULL/rỗng.`,
          warning,
        };
      }

      return {
        status: 'test_success',
        durationMs,
        isSelection: false,
        affectedRows,
        message: 'Test thành công',
        detail: `Ràng buộc CHECK khớp logic trên toàn bộ dữ liệu mẫu và ${probeRows.length} ca kiểm thử biên.`,
        warning,
      };
    } finally {
      probeDb?.close();
    }
  }

  private validateTriggerQuestion(
    question: Question,
    rawSql: string,
    durationMs: number,
    affectedRows: number,
    warnings: string[]
  ): WorkspaceResult {
    const warning = warnings.join(' ') || undefined;
    const refTrig = this.parseTriggerSpec(question.referenceSql);
    const userTrig = this.parseTriggerSpec(rawSql);

    if (!userTrig) {
      return {
        status: 'test_fail',
        durationMs,
        isSelection: false,
        affectedRows,
        message: 'Test thất bại',
        detail: 'Chưa thấy cú pháp CREATE TRIGGER <Tên> ON <Bảng> FOR/AFTER INSERT, UPDATE AS ...',
        warning,
      };
    }

    if (!refTrig) {
      return {
        status: 'exec_success',
        durationMs,
        isSelection: false,
        affectedRows,
        message: 'Thực thi thành công',
        detail: 'Đã lưu Trigger vào lược đồ thực hành.',
        warning,
      };
    }

    const errors: string[] = [];
    if (userTrig.tableName.toUpperCase() !== refTrig.tableName.toUpperCase()) {
      errors.push(`Trigger phải gắn ON ${refTrig.tableName} (hiện tại: ON ${userTrig.tableName})`);
    }

    const missingEvents = refTrig.events.filter((ev) => !userTrig.events.includes(ev));
    if (missingEvents.length > 0) {
      errors.push(`Thiếu sự kiện kích hoạt: ${missingEvents.join(', ')}`);
    }

    const refBodyUpper = refTrig.body.toUpperCase();
    const userBodyUpper = userTrig.body.toUpperCase();

    if (/\bINSERTED\b/.test(refBodyUpper) && !/\bINSERTED\b/.test(userBodyUpper)) {
      errors.push('Thiếu kiểm tra trên bảng ảo inserted');
    }
    if (/\bROLLBACK\b/.test(refBodyUpper) && !/\bROLLBACK\b/.test(userBodyUpper)) {
      errors.push('Thiếu lệnh ROLLBACK (hoặc ROLLBACK TRANSACTION) để hủy giao dịch sai');
    }
    if (
      /\b(RAISERROR|THROW)\b/.test(refBodyUpper) &&
      !/\b(RAISERROR|THROW|PRINT)\b/.test(userBodyUpper)
    ) {
      errors.push('Thiếu thông báo lỗi (RAISERROR / THROW / PRINT)');
    }

    // Ensure related joined tables from reference body are also referenced
    const joinedTables = Array.from(
      new Set(
        Array.from(refBodyUpper.matchAll(/\bJOIN\s+([A-Z0-9_]+)\b/g)).map((m) => m[1])
      )
    );
    for (const jt of joinedTables) {
      if (!new RegExp(`\\b${jt}\\b`).test(userBodyUpper)) {
        errors.push(`Thiếu đối chiếu với bảng ${jt}`);
      }
    }

    if (question.expectedKeywords && question.expectedKeywords.length > 0) {
      const upperAll = stripSqlComments(rawSql).toUpperCase();
      const missingKw = question.expectedKeywords.filter(
        (kw) => !upperAll.includes(kw.toUpperCase())
      );
      if (missingKw.length > 0) {
        errors.push(`Thiếu thuộc tính/từ khóa quan trọng: ${missingKw.join(', ')}`);
      }
    }

    if (errors.length > 0) {
      return {
        status: 'test_fail',
        durationMs,
        isSelection: false,
        affectedRows,
        message: 'Test thất bại',
        detail: errors.join(' | '),
        warning,
      };
    }

    return {
      status: 'test_success',
      durationMs,
      isSelection: false,
      affectedRows,
      message: 'Test thành công',
      detail: 'Cấu trúc Trigger hợp lệ: đúng bảng, đúng sự kiện, kiểm tra đủ bảng/cột liên quan và có hủy giao dịch.',
      warning,
    };
  }

  runCode(
    assignment: Assignment,
    question: Question,
    rawSql: string,
    isSelection: boolean
  ): WorkspaceResult {
    const start = performance.now();
    const cleaned = rawSql.trim();
    if (!cleaned) {
      return {
        status: 'exec_error',
        durationMs: 0,
        isSelection,
        message: 'Thực thi thất bại',
        detail: 'Trình soạn thảo đang trống. Hãy nhập câu lệnh SQL trước khi thực thi.',
      };
    }

    if (
      /\bWITH\s+(?:RECURSIVE\s+)?(?:"[^"]+"|\[[^\]]+\]|[A-Za-z_][A-Za-z0-9_]*)\s*(?:\([^)]*\))?\s+AS\s*\(/i.test(
        stripSqlComments(cleaned)
      )
    ) {
      return {
        status: 'exec_error',
        durationMs: 0,
        isSelection,
        message: 'Cú pháp CTE (WITH ... AS) không được phép sử dụng',
        detail:
          'Bài thi không cho phép dùng CTE (WITH ... AS). Hãy viết lại bằng truy vấn lồng (subquery), bảng dẫn xuất FROM (SELECT ...), GROUP BY/HAVING, TOP ... WITH TIES hoặc NOT EXISTS.',
        errorTip: {
          title: 'CTE (WITH ... AS) không được phép',
          cause: 'Câu lệnh đang sử dụng Common Table Expression (WITH <tên> AS (...)).',
          fix: 'Thay CTE bằng truy vấn con trong FROM (...) AS T hoặc WHERE ... IN (SELECT ...).',
        },
      };
    }

    // DDL / Constraint / Trigger questions execute against isolated studentDb
    if (question.category === 'ddl' || question.category === 'constraint' || question.category === 'trigger') {
      const warnings: string[] = [];
      try {
        const stmts = splitSqlStatements(
          cleaned.replace(/^\s*GO\s*$/gim, ';').replace(/\bSET\s+DATEFORMAT\s+[A-Za-z]+\s*;?/gi, '')
        );

        // When re-running a full CREATE TABLE schema script, reset studentDb first so re-submit never fails with "table already exists"
        const isFullCreateSchema =
          !isSelection &&
          question.category === 'ddl' &&
          stmts.some((s) => /^\s*CREATE\s+TABLE\b/i.test(stripSqlComments(s)));
        if (isFullCreateSchema) {
          this.resetStudentDb();
        } else if (isSelection) {
          const createdTables: string[] = [];
          for (const s of stmts) {
            const m = stripSqlComments(s).match(/^\s*CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([A-Za-z0-9_[\]]+)/i);
            if (m) {
              createdTables.push(m[1].replace(/[\[\]]/g, ''));
            }
          }
          if (createdTables.length > 0) {
            this.studentDb.run('PRAGMA foreign_keys = OFF;');
            for (const tbl of [...createdTables].reverse()) {
              this.studentDb.run(`DROP TABLE IF EXISTS "${tbl}";`);
            }
            this.studentDb.run('PRAGMA foreign_keys = ON;');
          }
        }

        for (const s of stmts) {
          const res = this.executeDdlStatement(s, assignment);
          if (res.warning && !warnings.includes(res.warning)) {
            warnings.push(res.warning);
          }
        }
        const durationMs = Math.max(1, Math.round(performance.now() - start));
        const affectedRows = this.studentDb.getRowsModified();

        if (isSelection) {
          return {
            status: 'exec_success',
            durationMs,
            isSelection,
            affectedRows,
            message: 'Thực thi thành công',
            detail: 'Đoạn mã DDL/ràng buộc được chọn đã chạy thành công trên schema thực hành.',
            warning: warnings.join(' ') || undefined,
          };
        }

        if (question.category === 'ddl') {
          return this.validateDdlQuestion(assignment, question, cleaned, durationMs, affectedRows, warnings);
        }
        if (question.category === 'constraint') {
          return this.validateCheckQuestion(assignment, question, cleaned, durationMs, affectedRows, warnings);
        }
        return this.validateTriggerQuestion(question, cleaned, durationMs, affectedRows, warnings);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          status: 'exec_error',
          durationMs: Math.max(1, Math.round(performance.now() - start)),
          isSelection,
          message: 'Thực thi thất bại',
          detail: msg,
          errorTip: mapSqlError(msg),
        };
      }
    }

    // DQL & DML questions execute against a fresh seeded Instructor DB
    let testDb: Database | null = null;
    let refDb: Database | null = null;
    try {
      testDb = this.createInstructorDb(assignment);
      const transpiledUser = transpileTSql(cleaned, {
        foldDiacritics: assignment.allowDiacriticFold ?? true,
      });

      if (question.category === 'dml') {
        const stmts = splitSqlStatements(transpiledUser);
        for (const s of stmts) {
          testDb.run(s);
        }
        const affectedRows = testDb.getRowsModified();
        const durationMs = Math.max(1, Math.round(performance.now() - start));

        if (question.dmlCheckSql) {
          refDb = this.createInstructorDb(assignment);
          const transpiledRef = transpileTSql(question.referenceSql, {
            foldDiacritics: assignment.allowDiacriticFold ?? true,
          });
          for (const s of splitSqlStatements(transpiledRef)) {
            refDb.run(s);
          }
          const actualCheck = testDb.exec(question.dmlCheckSql)[0];
          const expectedCheck = refDb.exec(question.dmlCheckSql)[0];
          if (actualCheck && expectedCheck) {
            const cmp = compareResults(
              actualCheck.columns,
              actualCheck.values as (string | number | null)[][],
              expectedCheck.columns,
              expectedCheck.values as (string | number | null)[][],
              true
            );
            return {
              status: cmp.matched ? 'test_success' : 'test_fail',
              durationMs,
              isSelection,
              affectedRows,
              message: cmp.matched ? 'Test thành công' : 'Test thất bại',
              detail: cmp.matched
                ? `Dữ liệu sau cập nhật khớp với đáp án mong đợi (${affectedRows} dòng bị ảnh hưởng).`
                : cmp.reason,
              columns: actualCheck.columns,
              rows: actualCheck.values as (string | number | null)[][],
            };
          }
        }

        return {
          status: 'exec_success',
          durationMs,
          isSelection,
          affectedRows,
          message: 'Thực thi thành công',
          detail: 'Câu lệnh cập nhật dữ liệu đã thực thi thành công.',
        };
      }

      // DQL (SELECT) execution + grading against referenceSql
      const stmts = splitSqlStatements(transpiledUser);
      let lastExec: { columns: string[]; values: unknown[][] } | undefined;
      for (const s of stmts) {
        const res = testDb.exec(s);
        if (res.length > 0) {
          lastExec = res[res.length - 1];
        } else {
          lastExec = { columns: [], values: [] };
        }
      }

      const cleanedActual = lastExec ? cleanExecResult(lastExec) : { columns: [], rows: [] };
      const durationMs = Math.max(1, Math.round(performance.now() - start));

      // If user only highlighted a sub-part, don't grade against full reference
      if (isSelection || !question.referenceSql.trim()) {
        return {
          status: 'exec_success',
          durationMs,
          isSelection,
          message: 'Thực thi thành công',
          detail: 'Đoạn mã được chọn đã thực thi thành công.',
          columns: cleanedActual.columns,
          rows: cleanedActual.rows,
        };
      }

      refDb = this.createInstructorDb(assignment);
      const transpiledRef = transpileTSql(question.referenceSql, {
        foldDiacritics: assignment.allowDiacriticFold ?? true,
      });
      const refExecRaw = refDb.exec(transpiledRef);
      const cleanedRef = refExecRaw[0]
        ? cleanExecResult(refExecRaw[0])
        : { columns: [], rows: [] };

      const cmp = compareResults(
        cleanedActual.columns,
        cleanedActual.rows,
        cleanedRef.columns,
        cleanedRef.rows,
        Boolean(question.orderSensitive)
      );

      if (cmp.matched) {
        return {
          status: 'test_success',
          durationMs,
          isSelection,
          message: 'Test thành công',
          detail: 'Kết quả khớp với đáp án mong đợi.',
          warning: cmp.warning,
          columns: cleanedActual.columns,
          rows: cleanedActual.rows,
        };
      }

      return {
        status: 'test_fail',
        durationMs,
        isSelection,
        message: 'Test thất bại',
        detail: cmp.reason || 'Kết quả không khớp với đáp án mong đợi.',
        warning: cmp.warning,
        columns: cleanedActual.columns,
        rows: cleanedActual.rows,
        expectedColumns: cleanedRef.columns,
        expectedRows: cleanedRef.rows,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        status: 'exec_error',
        durationMs: Math.max(1, Math.round(performance.now() - start)),
        isSelection,
        message: 'Thực thi thất bại',
        detail: msg,
        errorTip: mapSqlError(msg),
      };
    } finally {
      testDb?.close();
      refDb?.close();
    }
  }
}
