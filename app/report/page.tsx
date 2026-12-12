import { ReportForm } from "@/components/ReportForm.tsx";

type Search = Promise<{ product?: string; batch?: string }>;

export default async function ReportPage({ searchParams }: { searchParams: Search }) {
  const { product = "", batch = "" } = await searchParams;
  return (
    <>
      <h1>Report a suspect product</h1>
      <p className="muted">
        Reports go to MISTI inspectors. You can report anonymously; a phone number is only shared if you tick the consent box.
      </p>
      <ReportForm product={product} batch={batch} />
    </>
  );
}
