import { COLLECTIONS, minimise, type Collection, type CollectionRecord } from "./collections.ts";
import { listAll, type Filters, type Origin, type RawRecord, type Source } from "./sources.ts";
import type { Ministry } from "./types.ts";
import { PURPOSES, type Purpose } from "../privacy/purpose.ts";

/** One line of the data-exchange log the user sees: who was asked, why, and for which fields. */
export interface ExchangeEntry {
  ministry: Ministry;
  route: string;
  /** Every purpose this response served; a response reused for a second purpose says so. */
  purposes: string[];
  fields: readonly string[];
  records: number;
  origin: Origin;
}

/**
 * A purpose-bound view over one Source for a single user request.
 * Every call states a purpose, returns only catalogued fields, and is written to `log`.
 * Identical requests within one exchange are made once and shared.
 */
export class Exchange {
  readonly log: ExchangeEntry[] = [];
  readonly #source: Source;
  readonly #requests = new Map<string, { entry: Promise<ExchangeEntry>; raw: Promise<RawRecord[]> }>();

  constructor(source: Source) {
    this.#source = source;
  }

  async list<C extends Collection>(collection: C, filters: Filters, purpose: Purpose): Promise<CollectionRecord[C][]> {
    const query = new URLSearchParams(filters).toString();
    const raw = await this.#request(collection, query ? `?${query}` : "", purpose,
      () => listAll(this.#source, collection, filters));
    return raw.map((r) => minimise(collection, r));
  }

  async get<C extends Collection>(collection: C, id: string, purpose: Purpose): Promise<CollectionRecord[C] | null> {
    const [raw] = await this.#request(collection, `/${id}`, purpose, async () => {
      const record = await this.#source.get(collection, id);
      return record ? [record] : [];
    });
    return raw ? minimise(collection, raw) : null;
  }

  async #request(collection: Collection, suffix: string, purpose: Purpose, fetch: () => Promise<RawRecord[]>) {
    const spec = COLLECTIONS[collection];
    const route = `GET ${spec.path}${suffix}`;
    const existing = this.#requests.get(route);
    if (existing) {
      const entry = await existing.entry;
      if (!entry.purposes.includes(PURPOSES[purpose])) entry.purposes.push(PURPOSES[purpose]);
      return existing.raw;
    }
    const raw = fetch();
    const entry = raw.then((records) => {
      const logged: ExchangeEntry = {
        ministry: spec.ministry, route, purposes: [PURPOSES[purpose]], fields: spec.fields as readonly string[],
        records: records.length, origin: this.#source.origin(collection),
      };
      this.log.push(logged);
      return logged;
    });
    this.#requests.set(route, { entry, raw });
    return raw;
  }
}
