import { Resend } from "resend";
import { getJoinInvite, getLiteInvite, getProInvite } from "./email";

const resend = new Resend("re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV");

export async function sendInvite(
  email: string,
  link: string,
  plan: string,
  source: string,
) {
  const content =
    plan === "lite"
      ? getLiteInvite(email, link, source)
      : getProInvite(email, link, source);

  return await resend.emails.send({
    from: "aleria <aleria@welcome.aleria.com>",
    to: [email],
    subject: "welcome to aleria",
    html: content,
  });
}

export async function sendJoinInvite(
  email: string,
  link: string,
  team: string | null,
) {
  const content = getJoinInvite(team, link);

  await resend.emails.send({
    from: "aleria <aleria@welcome.aleria.com>",
    to: [email],
    subject: "welcome to aleria",
    html: content,
  });
}
