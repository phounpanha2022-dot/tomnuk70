# Tomnuk70 (ទំនុក)

Scan or type a product code and see whether it is real, safe and where it came from. Tomnuk70 asks MISTI (product register, batches, recalls, licences), MOC (company register) and MEF/GDT (tax registration) through the CamDX hackathon sandbox, then gives one verdict where every reason cites the ministry record behind it.

## Features

- **Trust check** (`/check`): one verdict (verified, caution or avoid). Every reason links to the MISTI, MOC or MEF record behind it.
- **Provenance trail**: the MEF trade documents from maker to importer to shop, with any unverified or rejected step flagged.
- **Recall Radar** (`/shop`): a shop pastes its stock list and every line is checked with the same engine, worst first.
- **Suspect report** (`/report`): anonymous by default. A phone number is shared only with an explicit, purpose-bound consent that expires after 90 days. The payload is SIMULATED.
- **Privacy** (`/privacy`) and a **data exchange log** under every result. Each request shows its purpose and the fields that were kept, and no personal data is used.
- **Khmer and English** toggle in the header.

## Run

```bash
npm install
cp .env.example .env.local   # CAMDX_MODE=offline works with no network and no token
npm run dev                  # http://localhost:3000
npm test                     # trust-engine unit tests (node:test, no extra deps)
```

Live sandbox: set `CAMDX_MODE=live` and `CAMDX_TOKEN` in `.env.local` (never commit it). On Vercel, set the same under Project Settings > Environment Variables.

## Demo scenarios (offline, SIMULATED data)

| Link | Expect |
|---|---|
| `/check?product=PROD-0001&batch=BATCH-0001` | Verified (Khmer pepper maker, all records in order) |
| `/check?product=PROD-0002` | Caution: a recall affects some batches |
| `/check?product=PROD-0002&batch=BATCH-0003` | Do not buy: recalled batch |
| `/check?product=PROD-0003` | Do not buy: revoked registration and licence |
| `/check?product=PROD-0004&batch=BATCH-0004` | Caution: safety alert, expired licence |
| `/check?product=PROD-0005&batch=BATCH-0005` | Do not buy: expired batch |
| `/check?product=FAKE-9999` | Do not buy: not in the register |

Printable QR codes for every scenario: `/demo` (open it on the deployed site so phones can reach it).

Recall Radar sample: open `/shop` and click "Try a sample shop".

## Project layout

```
app/                 pages: / (search), /check, /shop, /report, /privacy, /lang (language cookie)
components/          VerdictCard, FindingList, SupplyTrail, ExchangeLog, OriginBadge, CheckForm, ReportForm
lib/camdx/           types, collections (field catalogue), sources (live/offline), client (purpose-bound Exchange), config
lib/trust/verdict.ts pure verdict engine + tests
lib/provenance.ts    supply-chain tracer
lib/radar.ts         stock-list parsing and scanning
lib/report.ts        report + consent builder
lib/privacy/         declared purposes
data/fixtures/       SIMULATED offline records (or `npm run capture` output)
lib/demo.ts          pitch scenarios behind /demo QR codes
docs/                architecture.md, ai-declaration.md, deck-outline.md
```

## Datasets and references

- CamDX Hackathon Sandbox API, https://sbh-api.tsc.gov.kh/openapi.json (OpenAPI 0.4.0, synthetic dataset). Routes used: `/misti/open-api/v1/{products,product-batches,inspection-notices,licenses}`, `/moc/open-api/v1/organizations`, `/mef/open-api/v1/{tax-registrations,commercial-documents}`.
- DataEF / MEF open data (https://data.mef.gov.kh) was not used. Its API was not reachable while we built this, and the rules make it optional.
- SIMULATED records: `data/fixtures/*.json`, created by the participants. See `docs/ai-declaration.md`.

## Deploy (Vercel)

Import the repo, then set `CAMDX_MODE` (`offline` or `live`) and, for live, `CAMDX_TOKEN` under Project Settings, Environment Variables. No other configuration is needed.
