"use server";

import { sendReport } from "@/app/auth/actions";
import { db, User, usersToRoles } from "@aleria/db";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function approveUser(target: User) {
  await db
    .insert(usersToRoles)
    .values({ role: "whitelisted", userId: target.id })
    .onConflictDoNothing();

  await sendReport(`✅ approved ${target.email}`);
  revalidatePath(`/approve/${target.email}`);
}

export async function revokeUser(target: User) {
  await db.delete(usersToRoles).where(eq(usersToRoles.userId, target.id));

  await sendReport(`🅱️ revoked ${target.email}`);
  revalidatePath(`/approve/${target.email}`);
}
