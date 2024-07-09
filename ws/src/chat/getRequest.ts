import {
  getActionsSystemPrompt,
  getFewShots,
} from "@aleria/actions/prompts/actions";
import { get as getSystemPrompt } from "@aleria/actions/prompts/system";
import {
  getAgentDocs,
  getUserDocs,
  type Message,
  type StrippedDoc,
} from "@aleria/db";

export type Action = {
  action: (params: any) => any | Promise<any>;
  shots?: any[];
};

export type Actions = {
  [key: string]: Action;
};

type ChatMessage = { role: string; content: string };

type BaseRequest = {
  message: ChatMessage;
  messages: Message[];
  withActions?: boolean;
  userId?: string;
  agentId?: string | null;
};

type WithDocs = BaseRequest & {
  docs: StrippedDoc[];
};

function getActions({ messages, message, docs }: WithDocs) {
  const shots = getFewShots();

  console.log("shots: ", shots);
  console.log("prompt: ", getActionsSystemPrompt(docs));

  const system = {
    role: "system",
    content: getActionsSystemPrompt(docs),
  };

  return [...shots, ...messages, message, system];
}

function getMessages({ messages, message, docs }: WithDocs) {
  const system = {
    role: "system",
    content: getSystemPrompt({ docs }),
  };

  return [system, ...messages, message];
}

export async function getRequest(req: BaseRequest) {
  const { agentId, message, withActions, userId } = req;

  const docs =
    agentId === null ? await getUserDocs(userId) : await getAgentDocs(agentId);

  const base = {
    stream: true,
    max_tokens: 8192,
  };

  if (withActions) {
    const messages = getActions({
      messages: req.messages,
      message,
      docs,
    });

    return {
      ...base,
      messages,
    };
  }

  const messages = getMessages({
    agentId,
    messages: req.messages,
    message,
    docs,
  });

  return {
    ...base,
    messages,
  };
}
