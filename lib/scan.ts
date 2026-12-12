/** What a scanned code asks us to check. */
export interface ScanTarget {
  product: string;
  batch?: string;
}

const CODE = /^[A-Z][A-Z0-9-]*-\d{4}$/;

/**
 * Reads a QR payload: either a Tomnuk70 check link (any host, so printed codes survive a domain change)
 * or a bare "PRODUCT-CODE [BATCH]" as a maker might print on a pack. Anything else is not ours.
 */
export function parseScan(payload: string): ScanTarget | null {
  const text = payload.trim();
  try {
    const url = new URL(text);
    const product = url.searchParams.get("product");
    return product ? { product, batch: url.searchParams.get("batch") || undefined } : null;
  } catch {
    const [product, batch] = text.toUpperCase().split(/[\s,;|]+/);
    if (!product || !CODE.test(product)) return null;
    return { product, batch: batch && CODE.test(batch) ? batch : undefined };
  }
}

export const checkPath = ({ product, batch }: ScanTarget) =>
  `/check?${new URLSearchParams({ product, ...(batch && { batch }) })}`;
