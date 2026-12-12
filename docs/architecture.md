# Architecture and data flow

```mermaid
flowchart LR
  subgraph Users
    S[Shopper<br/>scan QR / type code]
    H[Shop / pharmacy<br/>stock list]
    R[Reporter<br/>optional consent]
  end
  subgraph Tomnuk70["Tomnuk70 (Next.js, server-side only)"]
    UI[Check · Recall Radar · Report · Privacy pages]
    E["Exchange<br/>purpose required per call<br/>field minimisation<br/>request de-dup + log"]
    V[Verdict engine<br/>pure function, tested]
    P[Provenance tracer]
    RP[Report builder<br/>consent gate]
    SRC{CAMDX_MODE}
  end
  subgraph CamDX["CamDX hackathon sandbox (X-Road style, read-only)"]
    MISTI[MISTI<br/>products · product-batches<br/>inspection-notices · licenses]
    MOC[MOC<br/>organizations]
    MEF[MEF/GDT<br/>tax-registrations<br/>commercial-documents]
  end
  FX[(data/fixtures<br/>SIMULATED or captured)]

  S --> UI
  H --> UI
  R --> RP
  UI --> E --> SRC
  SRC -- live: Bearer token --> MISTI & MOC & MEF
  SRC -- offline --> FX
  E --> V --> UI
  E --> P --> UI
  RP -. "SIMULATED payload (sandbox is read-only)" .-> MISTI
```

## One check, step by step

1. The shopper's code is resolved against the MISTI product register (`GET /misti/open-api/v1/products`, or `/products/{id}`).
2. Six requests then run **in parallel**: product batches, inspection notices, product licences (MISTI), maker and importer (MOC `/organizations/{id}`), and maker tax registration (MEF `/tax-registrations?organization_id=`).
3. The verdict engine (`lib/trust/verdict.ts`) maps each record status to a finding with a severity and the record id that backs it. The worst severity sets the verdict: verified, caution, or avoid.
4. The provenance tracer follows MEF commercial documents that name the product, tier by tier from the maker to the shop.
5. Every request is written to the data exchange log with its purpose and the fields that were kept. The log is shown under each result.

## Interoperability and DPI concepts used

- **Shared identifiers across ministries.** `PRODUCT-*`, `PRODUCT-BATCH-*`, `ORGANIZATION-*` and `LICENSE-*` keys join the MISTI, MOC and MEF registers without copying them. This is the X-Road "once-only" principle.
- **Consistent semantics.** The sandbox's status code lists (`registration_status`, `notice_type`, `License.status`, `CommercialDocument.status`) drive one typed rule table (`RULES`), so the same code always means the same thing.
- **Purpose limitation and data minimisation by construction.** `lib/camdx/collections.ts` is the only list of fields we keep, and `lib/privacy/purpose.ts` is the only list of purposes. The client cannot make a call without a purpose, and the privacy page is rendered from the same constants.
- **Consent as a record.** A report's phone number is released only with a `Consent`-shaped record that states the purpose, recipient, fields and expiry.
- **Offline resilience.** `CAMDX_MODE=offline` serves the same routes from local fixtures, using the sandbox's filter rules.

## Implemented vs simulated

| Part | Status |
|---|---|
| Sandbox reads (MISTI, MOC, MEF) | Implemented: `CAMDX_MODE=live` with the organiser token |
| Offline demo records | SIMULATED, participant-created, labelled in the UI |
| Sandbox snapshot (`npm run capture`) | Implemented: organiser data, minimised, labelled "SANDBOX CAPTURE" |
| Suspect report submission | SIMULATED: the sandbox is read-only, so the payload is shown, not sent |
| Real X-Road security server, CamDigiKey, signatures | Not used (not required by the rules) |
