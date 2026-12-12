// Snapshots the CamDX sandbox into data/fixtures so CAMDX_MODE=offline can demo real organiser data.
// Usage: npm run capture   (reads CAMDX_TOKEN from .env.local; restore the SIMULATED set with git checkout data/fixtures)
import { writeFile } from "node:fs/promises";
import { COLLECTIONS, pickFields, type Collection } from "../lib/camdx/collections.ts";
import { listAll, liveSource, type Filters, type FixtureFile } from "../lib/camdx/sources.ts";

const token = process.env.CAMDX_TOKEN;
if (!token) throw new Error("Put CAMDX_TOKEN in .env.local first.");
const source = liveSource(process.env.CAMDX_BASE_URL ?? "https://sbh-api.tsc.gov.kh", token);

/** Only product licences are relevant; doctor or tourism licences stay out of the snapshot. */
const SCOPE: Partial<Record<Collection, Filters>> = { licenses: { holder_type: "PRODUCT" } };

async function capture(collection: Collection): Promise<FixtureFile> {
  const items = (await listAll(source, collection, SCOPE[collection] ?? {})).map((raw) => pickFields(collection, raw));
  return {
    origin: "sandbox-capture",
    note: `Organiser sandbox records captured ${new Date().toISOString()}, minimised to the fields Tomnuk70 uses.`,
    items,
  };
}

const collections = Object.keys(COLLECTIONS) as Collection[];
const files = await Promise.all(collections.map(capture));
await Promise.all(collections.map((c, i) =>
  writeFile(`data/fixtures/${c}.json`, JSON.stringify(files[i], null, 1) + "\n")));
collections.forEach((c, i) => console.log(`${c}: ${files[i].items.length} records`));
