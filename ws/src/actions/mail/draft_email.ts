import { Shot, createAction } from "@aleria/ws/src/actions/utils/create";
import { getExample } from "@aleria/ws/src/actions/utils/getExample";
import { ulogger } from "@aleria/ws/src/actions/utils/logger";

type Params = {
  to_email: string;
  from_email: string;
  subject: string;
  body_markdown: string;
};

type Result = {
  message: string;
  isSent: boolean;
  toEmail: string;
  subject: string;
  bodyMarkdown: string;
};

const shots = [
  {
    role: "user",
    content: "draft an email with this info for support@aleria.cloud",
  },
  {
    role: "assistant",
    content: getExample({
      name: "form_email",
      params: {
        to_email: "support@aleria.cloud",
        subject: "LLM updates",
        body_markdown:
          "# Latest LLM updates\n\n* [aleria](https://aleria.com) released v7 version\n* [New paper](https://arxiv.org/abs/2301.13142) on arXiv discovering self-compressing neural networks",
      },
    }),
  },
] as Shot[];

export const draft_email = createAction<Params, Result>({
  name: "draft_email",
  prompt: `Draft email requests in markdown. Dont use if email not provided. You cannot send emails, user will accept sending email manually`,

  schema: {
    to_email: "recipient address",
    from_email: "sender address",
    subject: "subject",
    body_markdown: "content in markdown",
  },

  shots,

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      logger.debug("draft email params: ", { params });

      return {
        result: {
          message: "email draft done",
          isSent: false,
          toEmail: params.to_email,
          subject: params.subject,
          bodyMarkdown: params.body_markdown,
        },
        instructions:
          "do not repeat results of drafting an email, do not repeat email's content, user already has it in interface",
      };
    } catch (error: any) {
      logger.error("error drafting email: ", { error });

      return {
        error: error?.message,
        instructions: `try to fix this error ${error?.message} and rephrase your query again. if not fixable write a brief of error message that user can understand, without exposing any technical details`,
      };
    }
  },
});
