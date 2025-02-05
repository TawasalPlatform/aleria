"use server";

import { getMe } from "@/app/actions";
import { addSubscription, db, User, usersToRoles } from "@aleria/db";
import { sendInvite } from "@aleria/ws/src/lib/invite";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

export async function approveUser(target: User, formData: FormData) {
  const plan = formData.get("plan") as string;
  const quantity = formData.get("quantity") as string;

  const [subscription] = await addSubscription(
    target.email,
    plan,
    Number(quantity),
    "own",
  );
  const inviteLink = `${process.env.PUBLIC_URL}/onboarding/welcome/${subscription.id}`;
  await sendInvite(target.email, inviteLink, plan);

  const me = await getMe();
  await sendReport(
    `✅ approved ${target.email} with subscription ${subscription.planId} and ${subscription.quantity} members by ${me.email}`,
  );
  revalidatePath(`/manage/${target.email}`);
}

export async function revokeUser(target: User) {
  const me = await getMe();
  await db.delete(usersToRoles).where(eq(usersToRoles.userId, target.id));

  await sendReport(`🅱️ revoked ${target.email} by ${me.email}`);
  revalidatePath(`/manage/${target.email}`);
}

export async function sendReport(message: string, user?: User) {
  const headersList = headers();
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
