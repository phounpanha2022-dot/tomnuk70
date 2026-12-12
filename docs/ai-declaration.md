# Declaration of AI-generated and pre-existing components

## AI-assisted development
Team Tomnuk70 used Claude (Anthropic, model Claude Opus 5.5) through Claude Code during the event, on 12 and 13 December 2026. Claude:
- inspected the organiser OpenAPI specification and proposed the solution options;
- wrote most of the code in this repository (the CamDX client, verdict engine, provenance tracer, report builder, Recall Radar, pages and tests);
- drafted the Khmer interface text (`lib/i18n/km.ts`). **It needs review by a native speaker**;
- created the SIMULATED demo records in `data/fixtures/`;
- drafted this documentation.

The team reviewed, ran and takes responsibility for all code and explanations.

## Pre-existing components
- Next.js, React, TypeScript, `server-only`, `qrcode`, `jsqr`; Lucide icon paths (ISC) in the scanner (open-source frameworks, unmodified).
- Noto Sans Khmer font (Google Fonts, SIL Open Font License), self-hosted through `next/font`.
- No code from before the event was reused.

## Data
- Organiser data: CamDX Hackathon Sandbox API (`https://sbh-api.tsc.gov.kh`, OpenAPI 0.4.0, synthetic dataset frozen 2026-12-02). Used in live mode and by `npm run capture`.
- Participant data: `data/fixtures/*.json` with `"origin": "simulated"`. These are fictional records shaped to the sandbox schema and labelled SIMULATED wherever shown.
- No real citizen data, restricted records or production credentials are used.
