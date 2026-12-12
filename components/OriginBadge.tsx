import type { Origin } from "@/lib/camdx/sources.ts";
import { getMessages } from "@/lib/i18n/server.ts";

const LABEL = { simulated: "simulated", "sandbox-capture": "captured", "sandbox-live": "live" } as const;

/** Labels where a value came from. Anything not read live from the sandbox is marked so judges can tell. */
export async function OriginBadge({ origin }: { origin: Origin }) {
  const t = await getMessages();
  return <span className={`badge badge-${LABEL[origin]}`}>{t[LABEL[origin]]}</span>;
}
