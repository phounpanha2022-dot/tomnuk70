/**
 * Suspect-product reports. The sandbox is read-only, so a report is built and shown as the
 * SIMULATED payload MISTI would receive over CamDX; nothing is stored or sent.
 * Personal data (a phone number) is optional and only accepted with explicit consent.
 */

export const REPORT_REASONS = ["COUNTERFEIT", "HARMFUL_REACTION", "EXPIRED_ON_SALE", "MISLABELLED", "OTHER"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const CONSENT_PURPOSE = "Let MISTI inspectors contact me about this report";
export const CONSENT_DAYS = 90;

export interface ReportInput {
  product: string;
  batch?: string;
  reason: ReportReason;
  shop: string;
  details: string;
  /** Present only if the reporter chose to be contacted. */
  contact?: { phone: string; consented: boolean };
}

/** Mirrors the sandbox InspectionNotice, plus the report body. */
export interface SimulatedNotice {
  id: string;
  notice_type: "SUSPECT_REPORT";
  status: "OPEN";
  issued_on: string;
  product_ref: string;
  batch_ref?: string;
  reason: ReportReason;
  shop: string;
  details: string;
}

/** Mirrors the sandbox Consent record; the reporter is not identified beyond the phone they chose to give. */
export interface SimulatedConsent {
  id: string;
  requester: "MISTI";
  purpose: typeof CONSENT_PURPOSE;
  allowed_fields: ["Reporter.phone"];
  issued_at: string;
  expires_at: string;
  status: "GRANTED";
  authority_basis: "SELF";
}

export interface ReportReceipt {
  notice: SimulatedNotice;
  consent: SimulatedConsent | null;
  /** Exactly what would leave the device: the notice, plus the phone only under consent. */
  payload: { notice: SimulatedNotice; contact?: { phone: string; consent_id: string } };
}

export type ReportOutcome = { ok: true; receipt: ReportReceipt } | { ok: false; error: string };

const PHONE = /^(\+855|0)\s?\d{2}\s?\d{3}\s?\d{3,4}$/;

export function buildReport(input: ReportInput, now: Date): ReportOutcome {
  if (!input.product.trim()) return { ok: false, error: "Enter the product code from the pack." };
  if (!input.shop.trim()) return { ok: false, error: "Say where you bought it (shop and area), so inspectors can find it." };
  if (input.contact) {
    if (!PHONE.test(input.contact.phone.trim())) return { ok: false, error: "Enter a Cambodian phone number, or leave it empty to report anonymously." };
    if (!input.contact.consented) return { ok: false, error: "Tick the consent box to share your phone, or leave it empty to report anonymously." };
  }

  const stamp = now.toISOString();
  const suffix = stamp.replace(/\D/g, "").slice(2, 14);
  const notice: SimulatedNotice = {
    id: `SIMULATED-NOTICE-${suffix}`,
    notice_type: "SUSPECT_REPORT",
    status: "OPEN",
    issued_on: stamp.slice(0, 10),
    product_ref: input.product.trim().toUpperCase(),
    ...(input.batch?.trim() && { batch_ref: input.batch.trim().toUpperCase() }),
    reason: input.reason,
    shop: input.shop.trim(),
    details: input.details.trim(),
  };
  if (!input.contact) return { ok: true, receipt: { notice, consent: null, payload: { notice } } };

  const consent: SimulatedConsent = {
    id: `SIMULATED-CONSENT-${suffix}`,
    requester: "MISTI",
    purpose: CONSENT_PURPOSE,
    allowed_fields: ["Reporter.phone"],
    issued_at: stamp,
    expires_at: new Date(now.getTime() + CONSENT_DAYS * 86_400_000).toISOString(),
    status: "GRANTED",
    authority_basis: "SELF",
  };
  return {
    ok: true,
    receipt: { notice, consent, payload: { notice, contact: { phone: input.contact.phone.trim(), consent_id: consent.id } } },
  };
}
