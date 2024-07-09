import { getDefinition, getExample } from "../../utils/getExample";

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

export const prompt = getDefinition(
  "Email requests in markdown. Dont use if email not provided",
  schema,
);
