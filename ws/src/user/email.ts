import { db, messages } from "@aleria/db";
import { eq, sql } from "drizzle-orm";
import { marked } from "marked";
import { Resend } from "resend";
import { io } from "..";
import { wsLogger } from "../logger";

const resend = new Resend("re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV");

type Payload = {
  userId: string;
  to_email: string;
  body_markdown: string;
  subject: string;
  messageId: string;
  chatId: string | null;
  from_email?: string;
};

export const onEmail = async ({
  userId,
  to_email,
  body_markdown,
  subject,
  messageId,
  chatId,
  from_email,
}: Payload) => {
  const ulogger = wsLogger({ id: userId });

  try {
    await resend.emails.send({
      from: "aleria <aleria@aleria.cloud>",
      to: [to_email],
      subject: subject.trim(),
      html: (
        await marked.parse(body_markdown, { gfm: true, breaks: true })
      ).toString(),
    });

    const res = await db
      .update(messages)
      .set({
        content: sql.raw(
          "jsonb_set(content::jsonb, '{result,isSent}', 'true'::jsonb)",
        ),
      })
      .where(eq(messages.id, messageId));

    ulogger.error(`sent email`, res);

    io.to(`user-${userId}`).emit("email_sent", {
      to_email,
      userId,
      chatId,
    });
  } catch (e) {
    ulogger.error(`on send email error:`, { e });
  }
};
