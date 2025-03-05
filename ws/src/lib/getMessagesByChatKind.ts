import { getActionsSystemPrompt } from "@aleria/actions/src";
import { getCalendarActionsPrompt } from "@aleria/actions/src/calendar";
import { getDataroomActionsPrompt } from "@aleria/actions/src/dataroom";
import { getMailActionsPrompt } from "@aleria/actions/src/mail";
import { getNotesActionPrompt } from "@aleria/actions/src/notes";
import { getSystemPrompt } from "@aleria/actions/src/system";
import { getWorkflowActionPrompt } from "@aleria/actions/src/workflows";
import type { ChatKind, Model, Plan } from "@aleria/db";

type ChatMessage = {
  role: string;
  content: string;
};

type BaseRequest = {
  message: ChatMessage;
  messages: ChatMessage[];
  plan: Plan;
  chatKind?: ChatKind | null;
  attachments?: string[];
  chatId: string | null;
  userId: string;
  model: Model;
  voiceLang?: string | null;
};

const appsActionsPrompts = {
  dataroom: getDataroomActionsPrompt,
  meeting: getCalendarActionsPrompt,
  workflow: getWorkflowActionPrompt,
  notes: getNotesActionPrompt,
  mail: getMailActionsPrompt,
  default: getActionsSystemPrompt,
};

async function getActionsByApp({
  chatKind = null,
  chatId = null,
  plan,
  model,
}: {
  chatKind?: ChatKind | null;
  chatId?: string | null;
  plan: Plan;
  model: Model;
}) {
  if (model === "aleria_th") {
    return;
  }
  if (chatId && chatKind) {
    return await appsActionsPrompts[chatKind](chatId, plan);
  }

  return await appsActionsPrompts.default(plan);
}

function getUserContent({
  content,
  attachments,
}: {
  content: string;
  attachments?: string[];
}) {
  if (attachments) {
    const list = attachments.map((url) => `image_url: ${url}`).join("; ");
    return content + list;
  }

  return content;
}

function clearMessages(messages: ChatMessage[], model: Model) {
  if (model.startsWith("aleria_th")) {
    return [];
    // return messages.filter(
    //   ({ role }) => !["assistant_th", "request_reflection"].includes(role),
    // );
  }

  return messages;
}

export async function getMessagesByChatKind(req: BaseRequest) {
  const { chatKind, chatId, message, attachments, model, plan, voiceLang } =
    req;
  const { content, role } = message;

  const actions = await getActionsByApp({
    chatKind,
    chatId,
    plan,
    model,
  });

  const systemPrompt = getSystemPrompt(model, voiceLang);
  const actionsWithSystem = `${actions}\n\n\n<rules>\n${systemPrompt}\n</rules>`;

  const system = {
    role: "system",
    content: actionsWithSystem,
  };

  const messages = [
    system,
    ...clearMessages(req.messages, model),
    {
      role,
      content: getUserContent({ content, attachments }),
    },
  ];

  if (model !== "llama") {
    const chatRoles = ["user", "assistant", "system"];

    return messages.map((message) => ({
      ...message,
      role: chatRoles.includes(message.role) ? message.role : "tool",
    }));
  }

  return messages;
}
