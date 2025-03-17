"use server";

import { getMe } from "@/app/actions";
import { db, User, usersToRoles } from "@aleria/db";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

export async function approveUser(user: User) {
  const me = await getMe();

  await db
    .insert(usersToRoles)
    .values([{ role: "whitelisted", userId: user.id }])
    .onConflictDoNothing();

  await sendReport(`✅ approved ${user.email} by ${me.email}`);
  // await sendEmail('')
  revalidatePath(`/manage/${user.email}`);
}

export async function revokeUser(user: User) {
  const me = await getMe();
  await db.delete(usersToRoles).where(eq(usersToRoles.userId, user.id));

  await sendReport(`🅱️ revoked ${user.email} by ${me.email}`);
  revalidatePath(`/manage/${user.email}`);
}

export async function sendReport(message: string, user?: User) {
  const headersList = await headers();
  const host = headersList.get("host");

  const formData = new FormData();
  formData.append("parse_mode", "Markdown");
  formData.append("chat_id", "-63758");
  formData.append("text", message + " from " + host);

  if (user) {
    formData.append(
      "reply_markup",
      JSON.stringify({
        inline_keyboard: [
          [
            {
              text: "manage",
              url: `https://${host}/manage/${user.id}`,
            },
          ],
        ],
      }),
    );
  }

  try {
    const response = await fetch(
      `https://api.twl.ae/${process.env.TAWASAL_BOT_KEY}/sendMessage`,
      {
        headers: { accept: "application/json" },
        method: "POST",
        body: formData,
      },
    );

    if (!response.ok) {
      console.log(await response.text());
    }
  } catch (err) {
    console.log(`error sending report to tawasal bot: ${err}`);
  }
}
