"use server";

import { api } from "@/api-client";
import { getMe } from "@/app/actions";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function completeOnboarding(formData: FormData) {
  const emailStr = formData.get("emails") as string;
  const emails = emailStr.split(",");
  const teamId = formData.get("teamId") as string;
  const user = await getMe();

  if (!teamId) {
    redirect("/auth/sign-in");
  }

  await api().auth.onboarding.$post({
    json: { emails, teamId, userId: user.id },
  });

  revalidatePath(`/teams/${teamId}`);
}
