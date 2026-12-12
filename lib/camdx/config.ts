import "server-only";
import { Exchange } from "./client.ts";
import { liveSource, offlineSource, type FixtureFile, type Source } from "./sources.ts";
import type { Collection } from "./collections.ts";
import products from "../../data/fixtures/products.json";
import batches from "../../data/fixtures/product-batches.json";
import notices from "../../data/fixtures/inspection-notices.json";
import licenses from "../../data/fixtures/licenses.json";
import organizations from "../../data/fixtures/organizations.json";
import taxRegistrations from "../../data/fixtures/tax-registrations.json";
import commercialDocuments from "../../data/fixtures/commercial-documents.json";

const FIXTURES = {
  products,
  "product-batches": batches,
  "inspection-notices": notices,
  licenses,
  organizations,
  "tax-registrations": taxRegistrations,
  "commercial-documents": commercialDocuments,
} as unknown as Record<Collection, FixtureFile>;

export type Mode = "live" | "offline";

/** CAMDX_MODE=live calls the sandbox; anything else is offline, so a missing env never needs the network. */
export const MODE: Mode = process.env.CAMDX_MODE === "live" ? "live" : "offline";

function source(): Source {
  if (MODE === "offline") return offlineSource(FIXTURES);
  const token = process.env.CAMDX_TOKEN;
  if (!token) throw new Error("CAMDX_MODE=live needs CAMDX_TOKEN in .env.local or the Vercel environment.");
  return liveSource(process.env.CAMDX_BASE_URL ?? "https://sbh-api.tsc.gov.kh", token);
}

/** A fresh, purpose-logged exchange for one user request. */
export const openExchange = () => new Exchange(source());
