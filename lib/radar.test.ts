import { test } from "node:test";
import assert from "node:assert/strict";
import { parseStockList, MAX_LINES } from "./radar.ts";

test("parses CSV with a header, TSV and blank lines", () => {
  assert.deepEqual(parseStockList("product_code,batch\nPROD-0001,BATCH-0001\n\nPROD-0002\tBATCH-0003\nPROD-0003"), [
    { lineNo: 2, product: "PROD-0001", batch: "BATCH-0001" },
    { lineNo: 4, product: "PROD-0002", batch: "BATCH-0003" },
    { lineNo: 5, product: "PROD-0003", batch: undefined },
  ]);
});

test("caps the list so one scan cannot flood the sandbox", () => {
  assert.equal(parseStockList(Array(80).fill("PROD-0001").join("\n")).length, MAX_LINES);
});
