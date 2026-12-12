import { getMessages } from "@/lib/i18n/server.ts";

/** Plain GET form: the result is a shareable URL, which is also what a printed QR code encodes. */
export async function CheckForm({ product = "", batch = "" }: { product?: string; batch?: string }) {
  const t = await getMessages();
  return (
    <form action="/check" className="check-form">
      <label>
        {t.searchLabel}
        <input name="product" defaultValue={product} required placeholder="PROD-0001" autoCapitalize="characters" />
      </label>
      <label>
        {t.batchLabel}
        <input name="batch" defaultValue={batch} placeholder="BATCH-0001" autoCapitalize="characters" />
      </label>
      <button type="submit">{t.check}</button>
    </form>
  );
}
