import { pool } from "@workspace/db";
import { logger } from "./logger";

export interface QueryResult {
  success: boolean;
  columns: string[];
  rows: string[][];
  error: string | null;
  rowCount: number;
}

export async function executeUserQuery(schemaName: string, sql: string): Promise<QueryResult> {
  const client = await pool.connect();
  try {
    // Set search path to the question's schema for data, plus public for functions
    await client.query(`SET search_path TO ${schemaName}, public`);

    // Enforce read-only: only allow SELECT statements
    const trimmed = sql.trim().toUpperCase();
    const forbidden = ["INSERT", "UPDATE", "DELETE", "DROP", "CREATE", "ALTER", "TRUNCATE", "GRANT", "REVOKE", "EXECUTE", "CALL"];
    const startsWithForbidden = forbidden.some(kw => trimmed.startsWith(kw));
    if (startsWithForbidden) {
      return {
        success: false,
        columns: [],
        rows: [],
        error: "Only SELECT queries are allowed.",
        rowCount: 0,
      };
    }

    // Wrap in read-only transaction
    await client.query("BEGIN READ ONLY");
    const result = await client.query(sql);
    await client.query("COMMIT");

    const columns = result.fields.map((f: { name: string }) => f.name);
    const rows = (result.rows as Record<string, unknown>[]).map(row =>
      columns.map((col: string) => {
        const val = row[col];
        if (val === null || val === undefined) return "null";
        return String(val);
      })
    );

    return {
      success: true,
      columns,
      rows: rows.slice(0, 200),
      error: null,
      rowCount: result.rowCount ?? rows.length,
    };
  } catch (err: unknown) {
    try { await client.query("ROLLBACK"); } catch {}
    const message = err instanceof Error ? err.message : String(err);
    logger.warn({ err, schemaName, sql }, "User query error");
    return {
      success: false,
      columns: [],
      rows: [],
      error: message,
      rowCount: 0,
    };
  } finally {
    // Reset search path before releasing
    try { await client.query("RESET search_path"); } catch {}
    client.release();
  }
}

export function compareResults(a: QueryResult, b: QueryResult): boolean {
  if (!a.success || !b.success) return false;

  const normalize = (result: QueryResult) => {
    const colCount = result.columns.length;
    return result.rows
      .map(row => row.map(v => (v === null || v === undefined ? "null" : String(v).trim().toLowerCase())))
      .sort((x, y) => {
        for (let i = 0; i < colCount; i++) {
          const cmp = (x[i] ?? "").localeCompare(y[i] ?? "");
          if (cmp !== 0) return cmp;
        }
        return 0;
      });
  };

  if (a.columns.length !== b.columns.length) return false;

  const normA = normalize(a);
  const normB = normalize(b);

  if (normA.length !== normB.length) return false;

  for (let i = 0; i < normA.length; i++) {
    const rowA = normA[i];
    const rowB = normB[i];
    if (!rowA || !rowB) return false;
    for (let j = 0; j < rowA.length; j++) {
      if (rowA[j] !== rowB[j]) return false;
    }
  }
  return true;
}
