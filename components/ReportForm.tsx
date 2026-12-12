"use client";
import { useActionState } from "react";
import { submitReport } from "@/app/report/actions.ts";
import { CONSENT_DAYS, CONSENT_PURPOSE, REPORT_REASONS } from "@/lib/report.ts";

const REASON_LABEL = {
  COUNTERFEIT: "Looks fake or counterfeit",
  HARMFUL_REACTION: "Made someone ill or caused a reaction",
  EXPIRED_ON_SALE: "Expired but still on sale",
  MISLABELLED: "Label is wrong or missing Khmer information",
  OTHER: "Something else",
} as const;

export function ReportForm({ product, batch }: { product: string; batch: string }) {
  const [state, action, pending] = useActionState(submitReport, null);
  const outcome = state?.outcome;
  const f = state?.fields ?? { product, batch, reason: "", shop: "", details: "", phone: "", consent: false };

  if (outcome?.ok) {
    const { notice, consent, payload } = outcome.receipt;
    return (
      <section className="source">
        <h2>Report prepared <span className="badge badge-simulated">SIMULATED</span></h2>
        <p>
          The sandbox is read-only, so nothing was sent or stored. Over CamDX, MISTI would receive exactly this, as
          suspect report <code>{notice.id}</code>{consent && <> with consent <code>{consent.id}</code> (expires {consent.expires_at.slice(0, 10)})</>}:
        </p>
        <pre className="payload">{JSON.stringify(payload, null, 2)}</pre>
      </section>
    );
  }

  return (
    <form action={action} className="check-form" key={JSON.stringify(f)}>
      <label>Product code<input name="product" defaultValue={f.product} required /></label>
      <label>Batch number (optional)<input name="batch" defaultValue={f.batch} /></label>
      <label>
        What is wrong?
        <select name="reason" required defaultValue={f.reason}>
          <option value="" disabled>Choose one</option>
          {REPORT_REASONS.map((r) => <option key={r} value={r}>{REASON_LABEL[r]}</option>)}
        </select>
      </label>
      <label>Where did you buy it? (shop and area)<input name="shop" defaultValue={f.shop} required placeholder="Lucky Corner Mart, Toul Kork" /></label>
      <label>Details (optional)<textarea name="details" rows={3} defaultValue={f.details} /></label>
      <fieldset className="consent">
        <legend>Contact (optional). Leave empty to report anonymously.</legend>
        <label>Phone<input name="phone" defaultValue={f.phone} inputMode="tel" placeholder="012 345 678" /></label>
        <label className="inline">
          <input type="checkbox" name="consent" defaultChecked={f.consent} />
          <span>
            I consent to share <strong>only my phone number</strong> with <strong>MISTI</strong> for one purpose:
            “{CONSENT_PURPOSE}”. It expires after {CONSENT_DAYS} days.
          </span>
        </label>
      </fieldset>
      {outcome && !outcome.ok && <p className="form-error" role="alert">{outcome.error}</p>}
      <button type="submit" disabled={pending}>{pending ? "Preparing…" : "Prepare report"}</button>
    </form>
  );
}
