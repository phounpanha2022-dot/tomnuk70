import Link from "next/link";
import { CheckForm } from "@/components/CheckForm.tsx";
import { Scanner } from "@/components/Scanner.tsx";
import { openExchange } from "@/lib/camdx/config.ts";
import { getMessages } from "@/lib/i18n/server.ts";

export const dynamic = "force-dynamic";

export default async function Home() {
  const t = await getMessages();
  const products = (await openExchange().list("products", {}, "findProduct")).slice(0, 8);
  return (
    <>
      <p className="tagline">{t.appTagline}</p>
      <Scanner />
      <CheckForm />
      <h2>{t.tryThese}</h2>
      <ul className="demo-list">
        {products.map((p) => (
          <li key={p.id}>
            <Link href={`/check?product=${encodeURIComponent(p.product_code)}`}>
              {p.product_name} <code>{p.product_code}</code>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
