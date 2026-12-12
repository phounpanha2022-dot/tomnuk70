import type { Origin } from "@/lib/camdx/sources.ts";
import type { Ministry } from "@/lib/camdx/types.ts";
import type { Finding } from "@/lib/trust/verdict.ts";
import { getMessages } from "@/lib/i18n/server.ts";
import { OriginBadge } from "./OriginBadge.tsx";

/** One row per conclusion, grouped by the ministry whose record backs it. */
export async function FindingList({ findings, origins }: { findings: Finding[]; origins: Partial<Record<Ministry, Origin>> }) {
  const t = await getMessages();
  const ministries = [...new Set(findings.map((f) => f.ministry))];
  return (
    <div className="findings">
      {ministries.map((ministry) => (
        <section key={ministry} className="source">
          <h2>
            {t.ministry[ministry]} {origins[ministry] && <OriginBadge origin={origins[ministry]} />}
          </h2>
          <ul>
            {findings.filter((f) => f.ministry === ministry).map((f, i) => (
              <li key={i} className={`finding finding-${f.severity}`}>
                <span>{t.findings[f.code](f.params ?? {})}</span>
                {f.recordId && <code className="record">{f.recordId}</code>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
