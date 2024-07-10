import { actionsLogger } from "@/src/logger";
import { sendEvent } from "@aleria/jobs/src/lib/event";
import { marked } from "marked";
import { Resend } from "resend";

const resend = new Resend("re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV");

type Payload = {
  userId: string;
  actionMessageId: string;
  model: string;
  name: string;
  params: {
    to: string;
    subject: string;
    body: string;
  };
  requestId: string;
  agentId?: string | null;
};

export async function sendEmail(payload: Payload) {
  const { agentId, userId, actionMessageId, model, name, params, requestId } =
    payload;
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

  await sendEvent(
    {
      event: "action_fulfilled",
      user_id: userId,
      payload: {
        agentId,
        result: {
          message: "Email sent successfully",
          data,
          error,
        },
        model,
        name,
        actionMessageId,
        params,
        requestId,
        user_id: userId,
      },
    },
    "user",
  );

  return data;
}
