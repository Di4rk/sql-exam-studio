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
  const { transpileTSql, splitSqlStatements } = await vite.ssrLoadModule('/src/engine/tsqlEngine.ts');

  const wasmBinary = fs.readFileSync(path.join(root, 'public/sql-wasm.wasm'));
  const SQL = await initSqlJs({ wasmBinary });

  let failures = 0;
  let emptyWarnings = 0;
  let totalDql = 0;

  for (const a of ASSIGNMENTS) {
    for (const q of a.questions) {
      if (q.category !== 'dql' && q.category !== 'dml') continue;
      totalDql++;
      const db = new SQL.Database();
      try {
        db.run(a.setupDdl);
        db.run(a.seedSql);
        const transpiled = transpileTSql(q.referenceSql, {
          foldDiacritics: a.allowDiacriticFold ?? true,
        });
        const stmts = splitSqlStatements(transpiled);
        let rowsCount = 0;
        for (const s of stmts) {
          const res = db.exec(s);
          if (res.length > 0) {
            rowsCount = res[res.length - 1].values.length;
          }
        }
        if (q.category === 'dql' && rowsCount === 0) {
          emptyWarnings++;
          console.log(`[EMPTY] ${a.code || a.id} | ${q.title}`);
        } else {
          console.log(`[OK] ${a.code || a.id} | ${q.title} -> ${q.category === 'dql' ? rowsCount + ' rows' : 'DML ok'}`);
        }
      } catch (err) {
        failures++;
        console.error(`[FAIL] ${a.code || a.id} | ${q.title}:`, err.message);
      } finally {
        db.close();
      }
    }
  }

  console.log(`\nSummary: ${totalDql} DQL/DML checks | ${failures} errors | ${emptyWarnings} empty results`);
  if (failures > 0) process.exitCode = 1;
} finally {
  await vite.close();
}
