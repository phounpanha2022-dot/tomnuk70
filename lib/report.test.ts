import { test } from "node:test";
import assert from "node:assert/strict";
import { buildReport, type ReportInput } from "./report.ts";

const NOW = new Date("2026-12-12T08:00:00Z");
const base: ReportInput = { product: "prod-0003", reason: "HARMFUL_REACTION", shop: "Market stall, Phnom Penh", details: "Rash" };

test("anonymous report carries no personal data and needs no consent", () => {
  const out = buildReport(base, NOW);
  assert.ok(out.ok);
  assert.equal(out.receipt.consent, null);
  assert.deepEqual(Object.keys(out.receipt.payload), ["notice"]);
  assert.equal(out.receipt.notice.product_ref, "PROD-0003");
});

test("a phone without consent is refused", () => {
  const out = buildReport({ ...base, contact: { phone: "012 345 678", consented: false } }, NOW);
  assert.equal(out.ok, false);
});

test("a phone with consent creates a 90-day consent bound to the payload", () => {
  const out = buildReport({ ...base, contact: { phone: "012 345 678", consented: true } }, NOW);
  assert.ok(out.ok && out.receipt.consent);
  assert.equal(out.receipt.payload.contact?.consent_id, out.receipt.consent.id);
  assert.equal(out.receipt.consent.expires_at, "2027-03-12T08:00:00.000Z");
});

test("shop is required so inspectors can act", () => {
  assert.equal(buildReport({ ...base, shop: " " }, NOW).ok, false);
});
