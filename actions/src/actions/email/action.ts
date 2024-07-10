import { actionsLogger } from "@/src/logger";
import { marked } from "marked";
import { Resend } from "resend";

const resend = new Resend("re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV");

type Payload = {
  userId: string;
  params: {
    to: string;
    subject: string;
    body: string;
  };
};

export async function sendEmail(payload: Payload) {
  const { userId, params } = payload;
  const logger = actionsLogger({ id: userId });

  const { data, error } = await resend.emails.send({
    from: "aleria <aleria@aleria.cloud>",
    to: [params.to],
    subject: params.subject,
    html: await marked
      .parse(params.body, { gfm: true, breaks: true })
      .toString(),
  });

  if (error) {
    logger.debug("error sending email: ", { error });
  }

  logger.debug("email sent successfully: ", { data });

  return {
    message: "Email sent successfully",
    data,
    error,
  };
}
