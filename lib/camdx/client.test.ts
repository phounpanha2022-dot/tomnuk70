import { test } from "node:test";
import assert from "node:assert/strict";
import { Exchange } from "./client.ts";
import { offlineSource, type FixtureFile } from "./sources.ts";
import type { Collection } from "./collections.ts";

const fixture = (items: Record<string, unknown>[]): FixtureFile => ({ origin: "simulated", note: "", items });
const empty = fixture([]);
const org = { id: "ORGANIZATION-0001", legal_name: "A", kind: "BUSINESS", status: "ACTIVE", owner_id: "PERSON-0001", company_telephone_number: "+855 12 000 000" };
function exchange(counter: { calls: number }) {
  const source = offlineSource({
    products: empty, "product-batches": empty, "inspection-notices": empty, licenses: empty,
    organizations: fixture([org]), "tax-registrations": empty, "commercial-documents": empty,
  } satisfies Record<Collection, FixtureFile>);
  return new Exchange({ ...source, get: (c, id) => (counter.calls++, source.get(c, id)) });
}

test("personal and unused fields never leave the client", async () => {
  const result = await exchange({ calls: 0 }).get("organizations", "ORGANIZATION-0001", "checkCompany");
  assert.deepEqual(result, { id: "ORGANIZATION-0001", legal_name: "A", kind: "BUSINESS", status: "ACTIVE" });
});

test("a repeated request is made once and logs every purpose it served", async () => {
  const counter = { calls: 0 };
  const ex = exchange(counter);
  await Promise.all([
    ex.get("organizations", "ORGANIZATION-0001", "checkCompany"),
    ex.get("organizations", "ORGANIZATION-0001", "traceSupply"),
  ]);
  assert.equal(counter.calls, 1);
  assert.equal(ex.log.length, 1);
  assert.equal(ex.log[0].purposes.length, 2);
});
