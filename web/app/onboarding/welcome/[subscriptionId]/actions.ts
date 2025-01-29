"use server";

import { AuthError, setSessionTokenCookie } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { api } from "@/api-client";
import { sendEvent } from "@aleria/db/send-ws-event";
import { parseISO } from "date-fns";

export async function etisalatAuth(
  previousState: { status: string; message: string },
  formData: FormData,
) {
  try {
    const email = (formData.get("email") as string).toLowerCase();
    const password = formData.get("password") as string;
    const subscriptionId = formData.get("subscriptionId") as string;
    const teamId = formData.get("teamId") as string;

    const headersList = headers();
    const host = headersList.get("host");

    const res = await api().auth.etisalat.$post({
      json: { email, password, host, subscriptionId },
    });

    if (res.status === 200) {
      const json: any = await res.json();
      setSessionTokenCookie(json.token, parseISO(json.expiresAt));

      if (teamId) {
        await sendEvent({
          event: "new_member",
          payload: {
            userId: json.user?.id,
            teamId: teamId,
            email: json.user?.email,
          },
        });
        return redirect("/");
      }
      redirect(`/onboarding/${subscriptionId}`);
    } else {
      const json: any = await res.json();
      throw new AuthError(json.message, { code: res.status });
    }
  } catch (error) {
    if (isRedirectError(error)) {
      throw error;
    }
    if (error instanceof AuthError) {
      switch (error.cause.code) {
        case 401:
          return { status: "error", message: "invalid credentials" };
        case 402:
          return { status: "error", message: "no available slots in the team" };
        case 403:
          return { status: "error", message: "you are in waitlist queue" };
        case 404:
          return { status: "error", message: "user not found" };
        default:
          return { status: "error", message: "unknown error, investigating" };
      }
    }

    throw error;
  }
}
