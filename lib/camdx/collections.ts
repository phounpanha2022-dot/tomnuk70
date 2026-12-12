import type {
  CommercialDocument, InspectionNotice, License, Ministry, Organization, Product, ProductBatch, TaxRegistration,
} from "./types.ts";

/** Maps each collection we read to its record type. */
export interface CollectionRecord {
  products: Product;
  "product-batches": ProductBatch;
  "inspection-notices": InspectionNotice;
  licenses: License;
  organizations: Organization;
  "tax-registrations": TaxRegistration;
  "commercial-documents": CommercialDocument;
}
export type Collection = keyof CollectionRecord;

interface CollectionSpec<C extends Collection> {
  ministry: Ministry;
  /** Owning ministry's route prefix on the sandbox. */
  path: string;
  /** Data minimisation: the only fields we keep from this collection. */
  fields: readonly (keyof CollectionRecord[C])[];
}

/**
 * The single catalogue of what Tomnuk70 reads from CamDX, from whom, and which fields.
 * Shown verbatim on the privacy page, so the code and the stated policy cannot drift.
 */
export const COLLECTIONS: { [C in Collection]: CollectionSpec<C> } = {
  products: {
    ministry: "MISTI",
    path: "/misti/open-api/v1/products",
    fields: ["id", "product_name", "product_code", "manufacturer_id", "importer_id", "registration_status"],
  },
  "product-batches": {
    ministry: "MISTI",
    path: "/misti/open-api/v1/product-batches",
    fields: ["id", "product_id", "batch_ref", "manufactured_on", "expires_on", "status"],
  },
  "inspection-notices": {
    ministry: "MISTI",
    path: "/misti/open-api/v1/inspection-notices",
    fields: ["id", "product_id", "batch_id", "notice_type", "issued_on", "status"],
  },
  licenses: {
    ministry: "MISTI",
    path: "/misti/open-api/v1/licenses",
    fields: ["id", "holder_type", "holder_id", "license_type", "license_number", "expiry_date", "status"],
  },
  organizations: {
    ministry: "MOC",
    path: "/moc/open-api/v1/organizations",
    fields: ["id", "legal_name", "kind", "company_registration_number", "status"],
  },
  "tax-registrations": {
    ministry: "MEF",
    path: "/mef/open-api/v1/tax-registrations",
    fields: ["id", "organization_id", "status"],
  },
  "commercial-documents": {
    ministry: "MEF",
    path: "/mef/open-api/v1/commercial-documents",
    fields: ["id", "document_type", "document_ref", "supplier_id", "buyer_id", "issued_on", "status", "lines"],
  },
};

/** Keeps only the catalogued fields of a raw record (lines are cut down to their description). */
export function pickFields(collection: Collection, raw: Record<string, unknown>): Record<string, unknown> {
  const kept: Record<string, unknown> = {};
  for (const field of COLLECTIONS[collection].fields as readonly string[]) {
    if (raw[field] === undefined) continue;
    kept[field] = field === "lines"
      ? (raw.lines as { description: string }[]).map(({ description }) => ({ description }))
      : raw[field];
  }
  return kept;
}

/** Typed view of pickFields: the boundary where a sandbox record becomes one of our types. */
export const minimise = <C extends Collection>(collection: C, raw: Record<string, unknown>) =>
  pickFields(collection, raw) as unknown as CollectionRecord[C];
