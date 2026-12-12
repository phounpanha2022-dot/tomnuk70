import { COLLECTIONS, type Collection } from "@/lib/camdx/collections.ts";
import { MODE } from "@/lib/camdx/config.ts";
import { PURPOSES } from "@/lib/privacy/purpose.ts";
import { CONSENT_DAYS, CONSENT_PURPOSE } from "@/lib/report.ts";

/** Rendered from the same catalogue the client enforces, so the policy cannot drift from the code. */
export default function PrivacyPage() {
  return (
    <>
      <h1>What Tomnuk70 reads, and why</h1>
      <section className="source">
        <h2>Principles</h2>
        <ul className="plain">
          <li>A product check uses <strong>no personal data</strong>. It asks about products and companies only.</li>
          <li>Every request names a purpose and keeps only the fields listed below. Everything else (owners, phone numbers, emails, invoice amounts) is dropped on the server before the page is built.</li>
          <li>The CamDX token stays on the server ({MODE === "live" ? "live sandbox mode" : "offline mode: no network calls"}). It is never sent to the browser.</li>
          <li>Suspect reports are anonymous by default. A phone number is shared only with explicit consent: “{CONSENT_PURPOSE}”, MISTI only, expires after {CONSENT_DAYS} days.</li>
          <li>Every check shows its own data-exchange log, so a user can see each request made for them.</li>
        </ul>
      </section>
      <section className="source">
        <h2>Data sources and fields kept</h2>
        <table className="radar">
          <thead><tr><th>Ministry</th><th>Route</th><th>Fields kept</th></tr></thead>
          <tbody>
            {(Object.keys(COLLECTIONS) as Collection[]).map((c) => (
              <tr key={c}>
                <td>{COLLECTIONS[c].ministry}</td>
                <td><code>{COLLECTIONS[c].path}</code></td>
                <td className="muted">{(COLLECTIONS[c].fields as readonly string[]).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="source">
        <h2>Declared purposes</h2>
        <ul className="plain">{Object.values(PURPOSES).map((p) => <li key={p}>{p}</li>)}</ul>
      </section>
    </>
  );
}
