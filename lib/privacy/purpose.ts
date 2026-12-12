/**
 * Every data request names one of these purposes. Shown to the user next to each request,
 * so a request without a stated purpose cannot be written.
 */
export const PURPOSES = {
  findProduct: "Find the product the shopper scanned (MISTI product register)",
  checkBatch: "Check whether the shopper's batch is on record, expired or recalled",
  checkNotices: "Find open recalls, safety alerts or suspect reports for this product",
  checkLicense: "Confirm the product holds a valid MISTI product licence",
  checkCompany: "Confirm the manufacturer or importer is a registered, active company (MOC)",
  checkTax: "Confirm the manufacturer is tax-registered (MEF/GDT)",
  traceSupply: "Trace verified trade documents from maker to seller (MEF)",
} as const;

export type Purpose = keyof typeof PURPOSES;
