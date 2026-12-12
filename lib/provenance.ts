import type { Exchange } from "./camdx/client.ts";
import type { CommercialDocument, Organization, Product } from "./camdx/types.ts";

export type HopStatus = "verified" | "unverified" | "rejected";

/** One step in the supply chain: goods moving from supplier to buyer, backed by MEF trade documents. */
export interface Hop {
  supplier: Organization | null;
  buyer: Organization | null;
  supplierId: string;
  buyerId: string;
  documents: CommercialDocument[];
  status: HopStatus;
}

const MAX_TIERS = 4;

const mentions = (doc: CommercialDocument, product: Product) =>
  doc.lines.some((line) => line.description.toLowerCase().includes(product.product_name.toLowerCase()));

/** A rejected or void document taints the hop; a draft leaves it unverified. */
export function hopStatus(documents: CommercialDocument[]): HopStatus {
  if (documents.some((d) => d.status === "REJECTED" || d.status === "VOID")) return "rejected";
  return documents.every((d) => d.status === "VERIFIED") ? "verified" : "unverified";
}

/**
 * Follows MEF trade documents that name this product, tier by tier from the maker outwards.
 * Each tier's suppliers are queried in parallel; organisations seen once are not revisited.
 */
export async function traceSupply(exchange: Exchange, product: Product): Promise<Hop[]> {
  const documents: CommercialDocument[] = [];
  const seen = new Set<string>();
  let tier = [product.manufacturer_id];
  for (let depth = 0; depth < MAX_TIERS && tier.length; depth++) {
    tier.forEach((id) => seen.add(id));
    const found = (await Promise.all(tier.map((supplier_id) =>
      exchange.list("commercial-documents", { supplier_id }, "traceSupply")))).flat().filter((d) => mentions(d, product));
    documents.push(...found);
    tier = [...new Set(found.map((d) => d.buyer_id))].filter((id) => !seen.has(id));
  }

  const byPair = Map.groupBy(documents, (d) => `${d.supplier_id}>${d.buyer_id}`);
  const partyIds = [...new Set(documents.flatMap((d) => [d.supplier_id, d.buyer_id]))];
  const parties = new Map(await Promise.all(partyIds.map(async (id) =>
    [id, await exchange.get("organizations", id, "traceSupply")] as const)));

  return [...byPair.values()].map((docs) => ({
    supplierId: docs[0].supplier_id,
    buyerId: docs[0].buyer_id,
    supplier: parties.get(docs[0].supplier_id) ?? null,
    buyer: parties.get(docs[0].buyer_id) ?? null,
    documents: docs,
    status: hopStatus(docs),
  }));
}
