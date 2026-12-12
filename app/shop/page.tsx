import Link from "next/link";
import { ExchangeLog } from "@/components/ExchangeLog.tsx";
import { openExchange } from "@/lib/camdx/config.ts";
import { getMessages } from "@/lib/i18n/server.ts";
import { MAX_LINES, parseStockList, scanStock } from "@/lib/radar.ts";
import { todayInCambodia } from "@/lib/today.ts";

export const dynamic = "force-dynamic";

const SAMPLE = `product_code,batch
PROD-0001,BATCH-0001
PROD-0002,BATCH-0002
PROD-0002,BATCH-0003
PROD-0004,BATCH-0004
PROD-0005,BATCH-0005
PROD-0003
FAKE-9999`;

type Search = Promise<{ list?: string }>;

export default async function ShopPage({ searchParams }: { searchParams: Search }) {
  const { list = "" } = await searchParams;
  const t = await getMessages();
  const exchange = openExchange();
  const rows = list ? await scanStock(exchange, parseStockList(list), todayInCambodia()) : [];
  const count = (v: string) => rows.filter((r) => r.result.verdict === v).length;

  return (
    <>
      <h1>Recall Radar for shops</h1>
      <p className="muted">
        Paste your stock list (product code, batch; up to {MAX_LINES} lines). Every line is checked against MISTI recalls,
        batches and licences, MOC and MEF, with the same engine shoppers use. No customer data is involved.
      </p>
      <form action="/shop" className="check-form">
        <label>Stock list<textarea name="list" rows={8} defaultValue={list} placeholder={SAMPLE} required /></label>
        <button type="submit">Scan my shelf</button>
        <Link href={`/shop?list=${encodeURIComponent(SAMPLE)}`} className="muted">Try a sample shop</Link>
      </form>
      {rows.length > 0 && (
        <>
          <p className="radar-summary">
            <span className="pill pill-avoid">{count("avoid")} remove</span>
            <span className="pill pill-caution">{count("caution")} check</span>
            <span className="pill pill-verified">{count("verified")} ok</span>
          </p>
          <table className="radar">
            <thead><tr><th>Line</th><th>Product</th><th>Why</th></tr></thead>
            <tbody>
              {rows.map(({ line, result, headline }) => (
                <tr key={line.lineNo} className={`row-${result.verdict}`}>
                  <td>{line.lineNo}</td>
                  <td>
                    <Link href={`/check?${new URLSearchParams({ product: line.product, batch: line.batch ?? "" })}`}>
                      {result.evidence.product?.product_name ?? line.product}
                    </Link>
                    <div className="muted"><code>{line.product}</code>{line.batch && <> · <code>{line.batch}</code></>}</div>
                  </td>
                  <td><span className={`pill pill-${result.verdict}`}>{t.verdict[result.verdict]}</span> {t.findings[headline.code](headline.params ?? {})}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <ExchangeLog entries={exchange.log} />
        </>
      )}
    </>
  );
}
