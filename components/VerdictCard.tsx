import type { Product } from "@/lib/camdx/types.ts";
import type { Verdict } from "@/lib/trust/verdict.ts";
import { getMessages } from "@/lib/i18n/server.ts";

const ICON: Record<Verdict, string> = { verified: "✓", caution: "!", avoid: "✕" };

export async function VerdictCard({ verdict, product, batch }: { verdict: Verdict; product: Product | null; batch?: string }) {
  const t = await getMessages();
  return (
    <section className={`verdict verdict-${verdict}`} aria-live="polite">
      <span className="verdict-icon" aria-hidden>{ICON[verdict]}</span>
      <div>
        <h1>{t.verdict[verdict]}</h1>
        {product && (
          <p>
            {product.product_name} · <code>{product.product_code}</code>
            {batch && <> · {t.batchWord} <code>{batch}</code></>}
          </p>
        )}
      </div>
    </section>
  );
}
