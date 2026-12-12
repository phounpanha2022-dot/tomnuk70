# Pitch deck outline (5 minutes)

1. **Problem (30 s).** A mother in Phnom Penh holds a tin of infant formula and can't tell whether it is real, safe or recalled. The answers exist, but they are split across MISTI, MOC and MEF/GDT. Honest Khmer makers lose out to fakes.
2. **Tomnuk70 (20 s).** One scan returns one verdict, and every reason cites a ministry record. Built on CamDX data exchange.
3. **Live demo, shopper (90 s).**
   - Scan formula batch 0003: **Do not buy**, because the batch was recalled (MISTI notice). Then show where it came from: Golden Valley → Mekong Import → Lucky Corner Mart, all MEF-verified.
   - Switch to Khmer.
   - Open the data exchange log: 9 requests, each with its purpose and the fields kept, and no personal data.
4. **Live demo, shop (45 s).** Recall Radar: paste the shop's stock list and 4 lines are flagged "remove", worst first. It uses the same engine.
5. **Live demo, report (30 s).** The report is anonymous by default. A phone number is shared only with an explicit, purpose-bound consent that expires after 90 days. The sandbox is read-only, so the payload is SIMULATED.
6. **Data and interoperability (30 s).** Architecture diagram: shared identifiers, purpose limitation, minimisation, consent record, offline mode.
7. **Impact and adoption (30 s).** Shoppers get safety. Khmer makers get a verifiable badge. Shops get recall compliance, which is a paid B2B tier. MISTI gets crowd reports routed through CamDX.
8. **Implemented vs simulated, and next steps (15 s).** See the table in `docs/architecture.md`. Next steps: real QR codes on packs, a CamDX security server, and push alerts when a batch is recalled.

Likely questions to prepare for: how live sandbox data is labelled, what happens if CamDX is down (offline mode), why the verdict is not a score (it shows evidence rather than an opinion), and how the system scales (parallel calls per check, de-duplicated requests, Recall Radar capped at 50 lines).
