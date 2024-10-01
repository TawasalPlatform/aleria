"use server";

import { getMe } from "@/app/actions";
import { sendReport } from "@/app/auth/actions";
import { db, User, usersToRoles } from "@aleria/db";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function approveUser(target: User) {
  const me = await getMe();

  await db
    .insert(usersToRoles)
    .values({ role: "whitelisted", userId: target.id })
    .onConflictDoNothing();

  await sendReport(`✅ approved ${target.email} by ${me.email}`);
  revalidatePath(`/manage/${target.email}`);
}

export async function revokeUser(target: User) {
  const me = await getMe();
  await db.delete(usersToRoles).where(eq(usersToRoles.userId, target.id));

  await sendReport(`🅱️ revoked ${target.email} by ${me.email}`);
  revalidatePath(`/manage/${target.email}`);
}
