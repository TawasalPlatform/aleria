import { getDefinition, getExample } from "./getExample";

import { marked } from "marked";
import { Resend } from "resend";

const resend = new Resend("re_FYicP8ec_PEv72Jkbk61JYuJ2K5QYjZVV");

export async function action(args: any) {
  const { to_email, subject, body_markdown } = args;

  const { data, error } = await resend.emails.send({
    from: "Aleria <aleria@aleria.cloud>",
    to: [to_email],
    subject,
    html: await marked
      .parse(body_markdown, { gfm: true, breaks: true })
      .toString(),
  });

  if (error) {
    return { message: "Error sending email", error };
  }

  return {
    message: "Email sent successfully",
    data,
  };
}

const schema = {
  function_name: "send_email",
  params: {
    to_email: "recipient",
    subject: "subject",
    body_markdown: "content",
  },
};

const example = {
  name: "send_email",
  params: {
    to_email: "support@aleria.cloud",
    subject: "LLM updates",
    body_markdown: "",
  },
};

export const shots = [
  {
    role: "user",
    content: "send this info to support@aleria.cloud",
  },
  {
    role: "assistant",
    content: getExample(example),
  },
];

// TODO: needed? or how we define actions now?
export const prompt = getDefinition(
  "Email requests in markdown. Dont use if email not provided",
  schema,
);
