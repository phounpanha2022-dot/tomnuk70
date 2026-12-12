"use server";
import { buildReport, REPORT_REASONS, type ReportOutcome, type ReportReason } from "@/lib/report.ts";

export type ReportFields = Record<"product" | "batch" | "reason" | "shop" | "details" | "phone", string> & { consent: boolean };

/** The outcome plus what was typed: React resets the form after an action, so a refused report must refill it. */
export interface ReportState {
  outcome: ReportOutcome;
  fields: ReportFields;
}

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

/** Parses the form at the boundary; all rules live in buildReport. */
export async function submitReport(_previous: ReportState | null, form: FormData): Promise<ReportState> {
  const fields: ReportFields = {
    product: text(form, "product"), batch: text(form, "batch"), reason: text(form, "reason"),
    shop: text(form, "shop"), details: text(form, "details"), phone: text(form, "phone"),
    consent: form.get("consent") === "on",
  };
  const outcome: ReportOutcome = REPORT_REASONS.includes(fields.reason as ReportReason)
    ? buildReport({
      product: fields.product,
      batch: fields.batch || undefined,
      reason: fields.reason as ReportReason,
      shop: fields.shop,
      details: fields.details,
      contact: fields.phone ? { phone: fields.phone, consented: fields.consent } : undefined,
    }, new Date())
    : { ok: false, error: "Choose what is wrong with the product." };
  return { outcome, fields };
}
