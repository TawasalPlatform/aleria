import { ReactNode } from "react";
import { Resend } from "resend";
import { Email } from "../emails/email";
import { getLiteInvite, getProInvite } from "./email";

const resend = new Resend("re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV");

export async function sendInvite(email: string, link: string, plan: string) {
  const content =
    plan === "lite" ? getLiteInvite(email, link) : getProInvite(email, link);

  await resend.emails.send({
    from: "aleria <aleria@aleria.cloud>",
    to: [email],
    subject: "Aleria subscription",
    react: Email({ name: "Bu" }) as ReactNode,
  });
}
