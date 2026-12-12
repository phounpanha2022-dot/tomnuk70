import type { Exchange } from "./camdx/client.ts";
import type { Product } from "./camdx/types.ts";
import { assess, type Assessment, type Evidence } from "./trust/verdict.ts";

export interface CheckRequest {
  /** What the shopper scanned or typed: a product code (PROD-0001) or CamDX product id (PRODUCT-0001). */
  product: string;
  /** Batch number printed on the pack, if the shopper has one. */
  batch?: string;
}

export interface CheckResult extends Assessment {
  evidence: Evidence;
}

const PRODUCT_ID = /^PRODUCT-\d{4}$/;
const same = (a: string, b: string) => a.trim().toUpperCase() === b.trim().toUpperCase();

/** The sandbox has no product_code filter, so a code is matched against the public product register. */
async function findProduct(exchange: Exchange, query: string): Promise<Product | null> {
  if (PRODUCT_ID.test(query.trim().toUpperCase())) {
    return exchange.get("products", query.trim().toUpperCase(), "findProduct");
  }
  const all = await exchange.list("products", {}, "findProduct");
  return all.find((p) => same(p.product_code, query)) ?? null;
}

/** Asks MISTI, MOC and MEF about one product in parallel, and assesses the answers. Needs no personal data. */
export async function checkProduct(exchange: Exchange, request: CheckRequest, today: string): Promise<CheckResult> {
  const product = await findProduct(exchange, request.product);
  if (!product) {
    const evidence: Evidence = { product: null, notices: [], licenses: [], manufacturer: null, manufacturerTax: [] };
    return { ...assess(evidence, today), evidence };
  }

  const batchRef = request.batch?.trim();
  const [batches, notices, licenses, manufacturer, importer, manufacturerTax] = await Promise.all([
    batchRef ? exchange.list("product-batches", { product_id: product.id }, "checkBatch") : undefined,
    exchange.list("inspection-notices", { product_id: product.id }, "checkNotices"),
    exchange.list("licenses", { holder_type: "PRODUCT", holder_id: product.id }, "checkLicense"),
    exchange.get("organizations", product.manufacturer_id, "checkCompany"),
    product.importer_id ? exchange.get("organizations", product.importer_id, "checkCompany") : undefined,
    exchange.list("tax-registrations", { organization_id: product.manufacturer_id }, "checkTax"),
  ]);

  const evidence: Evidence = {
    product,
    batch: batchRef && batches
      ? { ref: batchRef, record: batches.find((b) => same(b.batch_ref, batchRef) || same(b.id, batchRef)) ?? null }
      : undefined,
    notices,
    licenses,
    manufacturer,
    importer,
    manufacturerTax,
  };
  return { ...assess(evidence, today), evidence };
}
