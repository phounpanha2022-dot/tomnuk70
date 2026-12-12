import type { Origin } from "@/lib/camdx/sources.ts";
import type { Hop } from "@/lib/provenance.ts";
import { getMessages } from "@/lib/i18n/server.ts";
import { OriginBadge } from "./OriginBadge.tsx";

/** "Where did it come from": maker to shop, one row per trade relationship, each backed by MEF documents. */
export async function SupplyTrail({ trail, origin }: { trail: Hop[]; origin?: Origin }) {
  const t = await getMessages();
  return (
    <section className="source trail">
      <h2>{t.trailTitle} {origin && <OriginBadge origin={origin} />}</h2>
      {trail.length === 0 ? (
        <p className="muted">{t.trailEmpty}</p>
      ) : (
        <ol>
          {trail.map((hop) => (
            <li key={`${hop.supplierId}>${hop.buyerId}`} className={`hop hop-${hop.status}`}>
              <div>
                <strong>{hop.supplier?.legal_name ?? hop.supplierId}</strong> → <strong>{hop.buyer?.legal_name ?? hop.buyerId}</strong>
              </div>
              <div className="muted">
                {t.hopStatus[hop.status]} ·{" "}
                {hop.documents.map((d) => `${d.document_type.toLowerCase().replace("_", " ")} ${d.document_ref} (${d.issued_on}, ${d.status.toLowerCase()})`).join("; ")}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
