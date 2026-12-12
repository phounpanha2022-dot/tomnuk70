import { COLLECTIONS, type Collection } from "./collections.ts";
import type { Page } from "./types.ts";

export type RawRecord = Record<string, unknown>;
export type Filters = Record<string, string>;
/** Where a value came from. Anything not read from the sandbox is SIMULATED in the UI. */
export type Origin = "sandbox-live" | "sandbox-capture" | "simulated";

export interface Source {
  readonly origin: (collection: Collection) => Origin;
  list(collection: Collection, filters: Filters, limit: number, offset: number): Promise<Page<RawRecord>>;
  get(collection: Collection, id: string): Promise<RawRecord | null>;
}

const PAGE_SIZE = 100;
const MAX_RECORDS = 1000;

/** Pages through a list route until every match (up to MAX_RECORDS) is read. */
export async function listAll(source: Source, collection: Collection, filters: Filters): Promise<RawRecord[]> {
  const all: RawRecord[] = [];
  for (let offset = 0; offset < MAX_RECORDS; offset += PAGE_SIZE) {
    const page = await source.list(collection, filters, PAGE_SIZE, offset);
    all.push(...page.items);
    if (offset + PAGE_SIZE >= page.total) break;
  }
  return all;
}

export class CamdxError extends Error {
  readonly status: number;
  readonly correlationId?: string;
  constructor(status: number, message: string, correlationId?: string) {
    super(message);
    this.status = status;
    this.correlationId = correlationId;
  }
}

/** Reads the organiser sandbox over HTTPS. Server-side only: the token never reaches the browser. */
export function liveSource(baseUrl: string, token: string): Source {
  async function call(url: string): Promise<RawRecord | null> {
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (res.status === 404) return null;
    const body = (await res.json()) as RawRecord;
    if (!res.ok) throw new CamdxError(res.status, String(body.message ?? res.statusText), body.correlation_id as string);
    return body;
  }
  return {
    origin: () => "sandbox-live",
    async list(collection, filters, limit, offset) {
      const query = new URLSearchParams({ ...filters, limit: String(limit), offset: String(offset) });
      const page = await call(`${baseUrl}${COLLECTIONS[collection].path}?${query}`);
      return (page ?? { items: [], total: 0, limit, offset }) as unknown as Page<RawRecord>;
    },
    get: (collection, id) => call(`${baseUrl}${COLLECTIONS[collection].path}/${encodeURIComponent(id)}`),
  };
}

export interface FixtureFile {
  origin: Exclude<Origin, "sandbox-live">;
  note: string;
  items: RawRecord[];
}

/** Answers the same list/get calls from local JSON, with the sandbox's AND / comma-OR filter rules. */
export function offlineSource(fixtures: Record<Collection, FixtureFile>): Source {
  const matches = (record: RawRecord, filters: Filters) =>
    Object.entries(filters).every(([field, value]) => value.split(",").includes(String(record[field])));
  return {
    origin: (collection) => fixtures[collection].origin,
    async list(collection, filters, limit, offset) {
      const all = fixtures[collection].items.filter((r) => matches(r, filters));
      return { items: all.slice(offset, offset + limit), total: all.length, limit, offset };
    },
    async get(collection, id) {
      return fixtures[collection].items.find((r) => r.id === id) ?? null;
    },
  };
}
