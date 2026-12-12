import { test } from "node:test";
import assert from "node:assert/strict";
import { checkPath, parseScan } from "./scan.ts";

test("reads a Tomnuk70 link from any host", () => {
  assert.deepEqual(parseScan("http://localhost:3070/check?product=PROD-0002&batch=BATCH-0003"),
    { product: "PROD-0002", batch: "BATCH-0003" });
  assert.deepEqual(parseScan("https://tomnuk70.vercel.app/check?product=PROD-0003"), { product: "PROD-0003", batch: undefined });
});

test("reads a bare code with an optional batch", () => {
  assert.deepEqual(parseScan(" prod-0001 BATCH-0001 "), { product: "PROD-0001", batch: "BATCH-0001" });
  assert.deepEqual(parseScan("PROD-0004"), { product: "PROD-0004", batch: undefined });
});

test("rejects codes that are not product codes", () => {
  assert.equal(parseScan("https://example.com/menu"), null);
  assert.equal(parseScan("hello world"), null);
});

test("builds the check link", () => {
  assert.equal(checkPath({ product: "PROD-0002", batch: "BATCH-0003" }), "/check?product=PROD-0002&batch=BATCH-0003");
});
