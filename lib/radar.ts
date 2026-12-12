import type { Exchange } from "./camdx/client.ts";
import { checkProduct, type CheckResult } from "./check.ts";
import { worstFinding, type Finding, type Verdict } from "./trust/verdict.ts";

/** One line of a shop's stock list: what is on the shelf. */
export interface StockLine {
  lineNo: number;
  product: string;
  batch?: string;
}

export interface RadarRow {
  line: StockLine;
  result: CheckResult;
  /** The single most serious finding, shown in the table; the full check is one click away. */
  headline: Finding;
}

export const MAX_LINES = 50;
const PARALLEL_CHECKS = 5;
const VERDICT_ORDER: Record<Verdict, number> = { avoid: 0, caution: 1, verified: 2 };

/** Accepts pasted CSV, TSV or space-separated "product,batch" lines; a header row is skipped. */
export function parseStockList(text: string): StockLine[] {
  return text.split(/\r?\n/)
    .map((raw, i) => ({ cells: raw.split(/[,\t;]|\s+/).map((c) => c.trim()).filter(Boolean), lineNo: i + 1 }))
    .filter(({ cells }) => cells.length > 0 && !/product/i.test(cells[0]))
    .slice(0, MAX_LINES)
    .map(({ cells, lineNo }) => ({ lineNo, product: cells[0], batch: cells[1] }));
}

/** Checks every stock line with the same engine as the shopper check, worst first. */
export async function scanStock(exchange: Exchange, lines: StockLine[], today: string): Promise<RadarRow[]> {
  const rows: RadarRow[] = [];
  for (let i = 0; i < lines.length; i += PARALLEL_CHECKS) {
    rows.push(...await Promise.all(lines.slice(i, i + PARALLEL_CHECKS).map(async (line) => {
      const result = await checkProduct(exchange, line, today);
      return { line, result, headline: worstFinding(result.findings) };
    })));
  }
  return rows.sort((a, b) => VERDICT_ORDER[a.result.verdict] - VERDICT_ORDER[b.result.verdict] || a.line.lineNo - b.line.lineNo);
}
