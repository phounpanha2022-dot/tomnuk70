// Record shapes from the CamDX Hackathon Sandbox API (openapi 0.4.0, source schema 0.2).
// Only the fields Tomnuk70 reads are typed; projection in client.ts drops everything else.

export type Ministry = "MISTI" | "MOC" | "MEF";

export interface Product {
  id: string;
  product_name: string;
  product_code: string;
  manufacturer_id: string;
  importer_id?: string;
  registration_status: "ON_RECORD" | "NO_RECORD" | "REVOKED" | "UNKNOWN";
}

export interface ProductBatch {
  id: string;
  product_id: string;
  batch_ref: string;
  manufactured_on: string;
  expires_on?: string;
  status: "ON_RECORD" | "RECALLED" | "UNKNOWN";
}

export interface InspectionNotice {
  id: string;
  product_id?: string;
  batch_id?: string;
  notice_type: "RECALL" | "SAFETY_ALERT" | "SUSPECT_REPORT";
  issued_on: string;
  status: "OPEN" | "RESOLVED" | "UNKNOWN";
}

export interface License {
  id: string;
  holder_type: "ORGANIZATION" | "PERSON" | "PRODUCT";
  holder_id: string;
  license_type: "TOURISM" | "DOCTOR" | "CLINIC" | "PRODUCT" | "OTHER";
  license_number: string;
  expiry_date: string;
  status: "ACTIVE" | "SUSPENDED" | "EXPIRED" | "REVOKED";
}

export interface Organization {
  id: string;
  legal_name: string;
  kind: "BUSINESS" | "GOVERNMENT" | "EDUCATION" | "HEALTH_PROVIDER" | "OTHER";
  company_registration_number?: string;
  status: "ACTIVE" | "INACTIVE" | "UNKNOWN";
}

export interface TaxRegistration {
  id: string;
  organization_id: string;
  status: "ACTIVE" | "INACTIVE" | "UNKNOWN";
}

export interface CommercialDocument {
  id: string;
  document_type: "INVOICE" | "PURCHASE_ORDER" | "DELIVERY_NOTE" | "RECEIPT";
  document_ref: string;
  supplier_id: string;
  buyer_id: string;
  issued_on: string;
  status: "DRAFT" | "VERIFIED" | "REJECTED" | "VOID";
  lines: { description: string }[];
}

/** Every list route returns this envelope. */
export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}
