import Link from "next/link";
import { CheckForm } from "@/components/CheckForm.tsx";
import { ExchangeLog } from "@/components/ExchangeLog.tsx";
import { FindingList } from "@/components/FindingList.tsx";
import { SupplyTrail } from "@/components/SupplyTrail.tsx";
import { VerdictCard } from "@/components/VerdictCard.tsx";
import { openExchange } from "@/lib/camdx/config.ts";
import { CamdxError } from "@/lib/camdx/sources.ts";
import { getMessages } from "@/lib/i18n/server.ts";
import { checkProduct } from "@/lib/check.ts";
import { traceSupply } from "@/lib/provenance.ts";
import { todayInCambodia } from "@/lib/today.ts";

export const dynamic = "force-dynamic";

type Search = Promise<{ product?: string; batch?: string }>;

export default async function CheckPage({ searchParams }: { searchParams: Search }) {
  const { product = "", batch } = await searchParams;
  const exchange = openExchange();
  const t = await getMessages();
  try {
    const result = await checkProduct(exchange, { product, batch: batch || undefined }, todayInCambodia());
    const { product: found } = result.evidence;
    const trail = found && await traceSupply(exchange, found);
    const origins = Object.fromEntries(exchange.log.map((e) => [e.ministry, e.origin]));
    return (
      <>
        <VerdictCard verdict={result.verdict} product={result.evidence.product} batch={batch} />
        <FindingList findings={result.findings} origins={origins} />
        {trail && <SupplyTrail trail={trail} origin={origins.MEF} />}
        <Link className="button secondary" href={`/report?${new URLSearchParams({ product, batch: batch ?? "" })}`}>
          {t.reportCta}
        </Link>
        <ExchangeLog entries={exchange.log} />
        <CheckForm product={product} batch={batch} />
      </>
    );
  } catch (error) {
    if (!(error instanceof CamdxError)) throw error;
    return (
      <section className="error">
        <h1>CamDX sandbox error {error.status}</h1>
        <p>{error.message}</p>
        {error.correlationId && <p className="muted">Correlation id: {error.correlationId}</p>}
        <p className="muted">Set CAMDX_MODE=offline to demo without the network.</p>
      </section>
    );
  }
}
