import { redirect } from "next/navigation";

export default function MedicinesIndexPage() {
  const slug = (process.env.DEFAULT_PHARMACY_SLUG ?? process.env.TENANT_SLUG ?? "").trim();
  if (!slug) redirect("/");
  redirect(`/p/${encodeURIComponent(slug)}/medicines`);
}
