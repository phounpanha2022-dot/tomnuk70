import type { ExchangeEntry } from "@/lib/camdx/client.ts";
import { getMessages } from "@/lib/i18n/server.ts";
import { OriginBadge } from "./OriginBadge.tsx";

/** The privacy receipt for one check: every request, its purpose and the fields kept. */
export async function ExchangeLog({ entries }: { entries: ExchangeEntry[] }) {
  const t = await getMessages();
  return (
    <details className="exchange">
      <summary>{t.exchangeTitle} ({entries.length})</summary>
      <p className="muted">{t.exchangeIntro}</p>
      <ol>
        {entries.map((e, i) => (
          <li key={i}>
            <div><strong>{e.ministry}</strong> <code>{e.route}</code> <OriginBadge origin={e.origin} /> · {e.records} {t.records}</div>
            <div>{t.purpose}: {e.purposes.join("; ")}</div>
            <div className="muted">{t.fieldsKept}: {e.fields.join(", ")}</div>
          </li>
        ))}
      </ol>
    </details>
  );
}
