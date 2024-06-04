import { getAgentDocs, type Message, type StrippedDoc } from "@aleria/db";
import {
  getActionsSystemPrompt,
  getFewShots,
} from "@aleria/ws/src/prompts/actions";
import { get as getSystemPrompt } from "@aleria/ws/src/prompts/system";

export type Action = {
  action: (params: any) => any | Promise<any>;
  shots?: any[];
};

export type Actions = {
  [key: string]: Action;
};

type ChatMessage = { role: string; content: string };

type BaseRequest = {
  agentId: string;
  message: ChatMessage;
  messages: Message[];
  withActions?: boolean;
};

type WithDocs = BaseRequest & {
  docs: StrippedDoc[];
};

// idk if like so much function calling for such simple tasks, it looks like uneccessary prop drilling lol
function getActions({ messages, message, docs, agentId }: WithDocs) {
  const shots = {
    role: "system",
    content: getFewShots(),
  };

  const system = {
    role: "system",
    content: getActionsSystemPrompt(docs, agentId),
  };

  const onlyConvo = messages
    .slice(-8)
    .filter(
      ({ role }) =>
        role !== "action_request" && role !== "action_request_fulfilled",
    );

  return [shots, ...onlyConvo, message, system];
}

function getMessages({ messages, message, docs }: WithDocs) {
  const system = {
    role: "system",
    content: getSystemPrompt({ docs }),
  };

  return [system, ...messages, message];
}

export async function getRequest(req: BaseRequest) {
  const { agentId, message, withActions } = req;
  const docs = await getAgentDocs(agentId);

  const base = {
    stream: true,
    max_tokens: 2048,
  };

  if (withActions) {
    const messages = getActions({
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
