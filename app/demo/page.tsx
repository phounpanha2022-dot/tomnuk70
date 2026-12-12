import { headers } from "next/headers";
import Link from "next/link";
import QRCode from "qrcode";
import { DEMO_SCENARIOS } from "@/lib/demo.ts";

export const dynamic = "force-dynamic";

/** Printable QR codes for the pitch. They point at whichever host serves this page (localhost, LAN or Vercel). */
export default async function DemoPage() {
  const h = await headers();
  const origin = `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const codes = await Promise.all(DEMO_SCENARIOS.map(async (s) => {
    const path = `/check?${new URLSearchParams({ product: s.product, ...("batch" in s && { batch: s.batch }) })}`;
    return { ...s, path, svg: await QRCode.toString(origin + path, { type: "svg", margin: 1 }) };
  }));
  return (
    <>
      <h1>Demo QR codes <span className="badge badge-simulated">SIMULATED</span></h1>
      <p className="muted">
        Scan with a phone camera. These codes match the offline SIMULATED dataset, and they point at {origin}. Open this page on
        the deployed site so phones can reach it.
      </p>
      <div className="qr-grid">
        {codes.map((c) => (
          <Link key={c.path} href={c.path} className="qr-card">
            <span className="qr" dangerouslySetInnerHTML={{ __html: c.svg }} />
            <strong>{c.title}</strong>
            <span className="muted">Expect: {c.expect}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
