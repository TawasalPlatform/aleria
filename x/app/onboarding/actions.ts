"use server";

import initApi from "@/api-client";
import { redirect } from "next/navigation";

export async function onboard(formData: FormData) {
  const api = await initApi();
  const teamName = formData.get("teamName")?.toString() as string;

  const res = await api.auth.onboarding.$post({
    json: { teamName },
  });

  redirect("/");
}
