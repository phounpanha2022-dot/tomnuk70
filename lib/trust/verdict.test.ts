import { test } from "node:test";
import assert from "node:assert/strict";
import { assess, type Evidence } from "./verdict.ts";

const TODAY = "2026-12-12";

const genuine: Evidence = {
  product: {
    id: "PRODUCT-0001", product_name: "Pepper", product_code: "PROD-0001",
    manufacturer_id: "ORGANIZATION-0001", registration_status: "ON_RECORD",
  },
  batch: {
    ref: "BATCH-0001",
    record: { id: "PRODUCT-BATCH-0001", product_id: "PRODUCT-0001", batch_ref: "BATCH-0001",
      manufactured_on: "2026-06-01", expires_on: "2027-06-01", status: "ON_RECORD" },
  },
  notices: [],
  licenses: [{ id: "LICENSE-0001", holder_type: "PRODUCT", holder_id: "PRODUCT-0001", license_type: "PRODUCT",
    license_number: "LIC-0001", expiry_date: "2027-01-01", status: "ACTIVE" }],
  manufacturer: { id: "ORGANIZATION-0001", legal_name: "Maker Co", kind: "BUSINESS", status: "ACTIVE" },
  manufacturerTax: [{ id: "TAX-REGISTRATION-0001", organization_id: "ORGANIZATION-0001", status: "ACTIVE" }],
};
const codes = (e: Evidence) => assess(e, TODAY).findings.map((f) => f.code);

test("all records in order gives verified, with every finding backed by a record", () => {
  const result = assess(genuine, TODAY);
  assert.equal(result.verdict, "verified");
  assert.ok(result.findings.every((f) => f.recordId));
});

test("unknown product is avoid and stops there", () => {
  assert.deepEqual(assess({ ...genuine, product: null }, TODAY), {
    verdict: "avoid",
    findings: [{ code: "product.not_found", severity: "block", ministry: "MISTI", recordId: undefined, params: undefined }],
  });
});

test("recalled batch is avoid", () => {
  const batch = { ref: "BATCH-0001", record: { ...genuine.batch!.record!, status: "RECALLED" as const } };
  assert.equal(assess({ ...genuine, batch }, TODAY).verdict, "avoid");
});

test("expiry date beats on-record status", () => {
  const batch = { ref: "BATCH-0001", record: { ...genuine.batch!.record!, expires_on: "2026-01-01" } };
  assert.ok(codes({ ...genuine, batch }).includes("batch.expired"));
});

test("a recall on another batch only matters when the shopper gave no batch", () => {
  const notices = [{ id: "INSPECTION-NOTICE-0001", product_id: "PRODUCT-0001", batch_id: "PRODUCT-BATCH-0009",
    notice_type: "RECALL" as const, issued_on: "2026-11-01", status: "OPEN" as const }];
  assert.equal(assess({ ...genuine, notices }, TODAY).verdict, "verified");
  const { batch: _omit, ...noBatch } = genuine;
  assert.ok(codes({ ...noBatch, notices }).includes("notice.batch_scoped"));
  assert.equal(assess({ ...noBatch, notices }, TODAY).verdict, "caution");
});

test("resolved notices are ignored, open product-wide recall is avoid", () => {
  const notice = { id: "INSPECTION-NOTICE-0002", product_id: "PRODUCT-0001", notice_type: "RECALL" as const,
    issued_on: "2026-11-01" };
  assert.equal(assess({ ...genuine, notices: [{ ...notice, status: "RESOLVED" }] }, TODAY).verdict, "verified");
  assert.equal(assess({ ...genuine, notices: [{ ...notice, status: "OPEN" }] }, TODAY).verdict, "avoid");
});

test("a past-expiry ACTIVE licence counts as expired; revoked outranks it", () => {
  const stale = { ...genuine.licenses[0], expiry_date: "2026-01-01" };
  assert.ok(codes({ ...genuine, licenses: [stale] }).includes("license.expired"));
  const revoked = { ...genuine.licenses[0], id: "LICENSE-0002", status: "REVOKED" as const };
  assert.ok(codes({ ...genuine, licenses: [stale, revoked] }).includes("license.revoked"));
});

test("missing tax registration and inactive importer give caution", () => {
  const importer = { id: "ORGANIZATION-0002", legal_name: "Imp", kind: "BUSINESS" as const, status: "INACTIVE" as const };
  const result = assess({ ...genuine, manufacturerTax: [], importer }, TODAY);
  assert.equal(result.verdict, "caution");
  assert.ok(result.findings.some((f) => f.code === "tax.none"));
  assert.ok(result.findings.some((f) => f.code === "company.inactive" && f.params?.role === "importer"));
});
