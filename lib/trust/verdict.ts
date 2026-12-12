import type {
  InspectionNotice, License, Ministry, Organization, Product, ProductBatch, TaxRegistration,
} from "../camdx/types.ts";

export type Severity = "ok" | "info" | "warn" | "block";
export type Verdict = "verified" | "caution" | "avoid";

/** Every conclusion the engine can draw, with its weight and the ministry whose record backs it. */
export const RULES = {
  "product.on_record": { severity: "ok", ministry: "MISTI" },
  "product.no_record": { severity: "block", ministry: "MISTI" },
  "product.revoked": { severity: "block", ministry: "MISTI" },
  "product.unknown": { severity: "warn", ministry: "MISTI" },
  "product.not_found": { severity: "block", ministry: "MISTI" },
  "batch.on_record": { severity: "ok", ministry: "MISTI" },
  "batch.recalled": { severity: "block", ministry: "MISTI" },
  "batch.expired": { severity: "block", ministry: "MISTI" },
  "batch.unknown": { severity: "warn", ministry: "MISTI" },
  "batch.not_found": { severity: "warn", ministry: "MISTI" },
  "batch.not_given": { severity: "info", ministry: "MISTI" },
  "notice.recall": { severity: "block", ministry: "MISTI" },
  "notice.safety_alert": { severity: "warn", ministry: "MISTI" },
  "notice.suspect_report": { severity: "warn", ministry: "MISTI" },
  "notice.batch_scoped": { severity: "warn", ministry: "MISTI" },
  "license.active": { severity: "ok", ministry: "MISTI" },
  "license.expired": { severity: "warn", ministry: "MISTI" },
  "license.suspended": { severity: "block", ministry: "MISTI" },
  "license.revoked": { severity: "block", ministry: "MISTI" },
  "license.none": { severity: "warn", ministry: "MISTI" },
  "company.active": { severity: "ok", ministry: "MOC" },
  "company.inactive": { severity: "warn", ministry: "MOC" },
  "company.unknown": { severity: "warn", ministry: "MOC" },
  "company.not_found": { severity: "warn", ministry: "MOC" },
  "tax.active": { severity: "ok", ministry: "MEF" },
  "tax.inactive": { severity: "warn", ministry: "MEF" },
  "tax.none": { severity: "warn", ministry: "MEF" },
} as const satisfies Record<string, { severity: Severity; ministry: Ministry }>;

export type FindingCode = keyof typeof RULES;

export interface Finding {
  code: FindingCode;
  severity: Severity;
  ministry: Ministry;
  /** The CamDX record that backs this finding, so every claim is traceable. */
  recordId?: string;
  params?: Record<string, string>;
}

/** Everything the ministries said about one scanned product. */
export interface Evidence {
  product: Product | null;
  /** Absent when the shopper gave no batch number. */
  batch?: { ref: string; record: ProductBatch | null };
  notices: InspectionNotice[];
  licenses: License[];
  manufacturer: Organization | null;
  /** Absent when the product has no importer. */
  importer?: Organization | null;
  manufacturerTax: TaxRegistration[];
}

export interface Assessment {
  verdict: Verdict;
  findings: Finding[];
}

const RANK: Record<Severity, number> = { ok: 0, info: 1, warn: 2, block: 3 };
const VERDICT: Record<Severity, Verdict> = { ok: "verified", info: "verified", warn: "caution", block: "avoid" };

/** The most serious finding (the first one wins a tie); it alone decides the verdict. */
export const worstFinding = (findings: Finding[]): Finding =>
  findings.reduce((worst, f) => (RANK[f.severity] > RANK[worst.severity] ? f : worst));

const PRODUCT_CODE = {
  ON_RECORD: "product.on_record", NO_RECORD: "product.no_record", REVOKED: "product.revoked", UNKNOWN: "product.unknown",
} as const satisfies Record<Product["registration_status"], FindingCode>;
const BATCH_CODE = {
  ON_RECORD: "batch.on_record", RECALLED: "batch.recalled", UNKNOWN: "batch.unknown",
} as const satisfies Record<ProductBatch["status"], FindingCode>;
const NOTICE_CODE = {
  RECALL: "notice.recall", SAFETY_ALERT: "notice.safety_alert", SUSPECT_REPORT: "notice.suspect_report",
} as const satisfies Record<InspectionNotice["notice_type"], FindingCode>;
const COMPANY_CODE = {
  ACTIVE: "company.active", INACTIVE: "company.inactive", UNKNOWN: "company.unknown",
} as const satisfies Record<Organization["status"], FindingCode>;
/** Worst licence state first: one bad licence outweighs an expired one. */
const LICENSE_PRECEDENCE = [
  ["REVOKED", "license.revoked"], ["SUSPENDED", "license.suspended"], ["EXPIRED", "license.expired"],
] as const;

/** Turns ministry records into a verdict. Pure: same evidence and date, same answer. */
export function assess(evidence: Evidence, today: string): Assessment {
  const findings: Finding[] = [];
  const add = (code: FindingCode, recordId?: string, params?: Record<string, string>) =>
    findings.push({ code, ...RULES[code], recordId, params });

  const { product } = evidence;
  if (!product) {
    add("product.not_found");
    return summarise(findings);
  }
  add(PRODUCT_CODE[product.registration_status], product.id);

  const batch = evidence.batch?.record ?? null;
  if (!evidence.batch) add("batch.not_given");
  else if (!batch) add("batch.not_found", undefined, { ref: evidence.batch.ref });
  else if (batch.expires_on && batch.expires_on < today) add("batch.expired", batch.id, { date: batch.expires_on });
  else add(BATCH_CODE[batch.status], batch.id);

  for (const notice of evidence.notices) {
    if (notice.status !== "OPEN") continue;
    if (!notice.batch_id || notice.batch_id === batch?.id) add(NOTICE_CODE[notice.notice_type], notice.id);
    else if (!evidence.batch) add("notice.batch_scoped", notice.id, { type: notice.notice_type });
  }

  const productLicenses = evidence.licenses.filter((l) => l.license_type === "PRODUCT");
  const valid = productLicenses.find((l) => l.status === "ACTIVE" && l.expiry_date >= today);
  const effectiveStatus = (l: License) => (l.status === "ACTIVE" ? "EXPIRED" : l.status);
  const worst = LICENSE_PRECEDENCE.find(([status]) => productLicenses.some((l) => effectiveStatus(l) === status));
  if (valid) add("license.active", valid.id, { number: valid.license_number, until: valid.expiry_date });
  else if (worst) add(worst[1], productLicenses.find((l) => effectiveStatus(l) === worst[0])!.id);
  else add("license.none");

  addCompany(add, evidence.manufacturer, "maker");
  if (evidence.importer !== undefined) addCompany(add, evidence.importer, "importer");

  const tax = evidence.manufacturerTax;
  const active = tax.find((t) => t.status === "ACTIVE");
  if (active) add("tax.active", active.id);
  else if (tax.length) add("tax.inactive", tax[0].id);
  else add("tax.none");

  return summarise(findings);
}

function addCompany(
  add: (code: FindingCode, recordId?: string, params?: Record<string, string>) => void,
  org: Organization | null,
  role: "maker" | "importer",
) {
  if (!org) add("company.not_found", undefined, { role });
  else add(COMPANY_CODE[org.status], org.id, { role, name: org.legal_name });
}

const summarise = (findings: Finding[]): Assessment => ({ verdict: VERDICT[worstFinding(findings).severity], findings });
