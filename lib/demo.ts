/** Pitch scenarios for the SIMULATED offline dataset, one per verdict path. */
export const DEMO_SCENARIOS = [
  { title: "Kampot pepper, good batch", expect: "Verified", product: "PROD-0001", batch: "BATCH-0001" },
  { title: "Infant formula, recalled batch", expect: "Do not buy", product: "PROD-0002", batch: "BATCH-0003" },
  { title: "Infant formula, no batch given", expect: "Check before you buy", product: "PROD-0002" },
  { title: "Whitening cream, revoked", expect: "Do not buy", product: "PROD-0003" },
  { title: "Fish sauce, safety alert", expect: "Check before you buy", product: "PROD-0004", batch: "BATCH-0004" },
  { title: "Palm sugar, expired batch", expect: "Do not buy", product: "PROD-0005", batch: "BATCH-0005" },
  { title: "Counterfeit code", expect: "Do not buy", product: "FAKE-9999" },
] as const;
