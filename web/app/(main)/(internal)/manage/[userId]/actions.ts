"use server";

import { etisalatApi } from "@/api-client";
import { getMe } from "@/app/actions";
import { addSubscription, Subscription, User } from "@aleria/db";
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
  const me = await getMe();

  await fetch(`${process.env.NEXT_PUBLIC_JOBS_API_URL}/onboarding/send-email`, {
    method: "POST",
    body: JSON.stringify({
      email: target.email,
      inviteLink,
      planId: plan,
      source: "own",
      me: me.email,
      subscriptionId: subscription.id,
      userId: target.id,
    }),
    headers: {
      Accept: "application/json",
    },
  });

  revalidatePath(`/manage/${target.email}`);
}

export async function revokeSubscription(target: Subscription) {
  const me = await getMe();
  await etisalatApi().etisalat.v1.subscriptions[
    ":subscriptionID"
  ].suspend.$post({
    param: { subscriptionID: target.id },
  });
  await sendReport(
    `🅱️ revoked ${target.planId} subscription of ${target.email} by ${me.email}`,
  );
  revalidatePath(`/manage/${target.email}`);
}

export async function reactivateSubscription(target: Subscription) {
  const me = await getMe();

  await etisalatApi().etisalat.v1.subscriptions[
    ":subscriptionID"
  ].reactivate.$post({
    param: { subscriptionID: target.id },
  });

  await sendReport(
    `✅ reactivated ${target.planId} subscription of ${target.email} by ${me.email}`,
  );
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
      console.error("cannot send report", {
        req: message,
        res: await response.text(),
        code: response.status,
      });
    }
  } catch (err) {
    console.log(`error sending report to tawasal bot: ${err}`);
  }
}
