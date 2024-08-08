import { Shot, createAction } from "@aleria/actions/src/utils/create";
import { getExample } from "@aleria/actions/src/utils/getExample";
import { ulogger } from "@aleria/actions/src/utils/logger";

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
          "# Latest LLM updates\n\n* [aleria](https://aleria.cloud) released v7 version\n* [New paper](https://arxiv.org/abs/2301.13142) on arXiv discovering self-compressing neural networks",
      },
    }),
  },
] as Shot[];

export const draft_email = createAction({
  name: "draft_email",
  prompt: `Draft email requests in markdown. Dont use if email not provided. You cannot send emails, user will accept sending email manually`,

  schema: {
    to_email: "recipient address",
    subject: "subject",
    body_markdown: "content in markdown",
  },

  shots,

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    logger.debug("draft email params: ", { params });

    return {
      message: "Email draft done",
      isSent: false,
    };
  },
});
