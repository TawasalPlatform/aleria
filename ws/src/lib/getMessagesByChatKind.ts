import { getCalendarActionsPrompt } from "@aleria/ws/src/actions/calendar";
import { getDataroomActionsPrompt } from "@aleria/ws/src/actions/dataroom";
import { getDocxActionsPrompt } from "@aleria/ws/src/actions/docx";
import { getMailActionsPrompt } from "@aleria/ws/src/actions/mail";
import { getNotesActionPrompt } from "@aleria/ws/src/actions/notes";
import { getWorkflowActionPrompt } from "@aleria/ws/src/actions/workflows";

import { getActionsSystemPrompt } from "@aleria/ws/src/actions";
import { getSystemPrompt } from "@aleria/ws/src/actions/system";

import type { ChatKind, Model, Plan } from "@aleria/db";

type ChatMessage = {
  role: string;
  content: string;
};

type BaseRequest = {
  messages: ChatMessage[];
  plan: Plan;
  chatKind?: ChatKind | null;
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
  docx: getDocxActionsPrompt,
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
  if (chatId && chatKind) {
    return await appsActionsPrompts[chatKind](chatId, plan);
  }

  return await appsActionsPrompts.default(plan);
}

export async function getMessagesByChatKind(req: BaseRequest) {
  const { chatKind, chatId, model, plan } = req;

  const actions = await getActionsByApp({
    chatKind,
    chatId,
    plan,
    model,
  });

  const systemPrompt = getSystemPrompt(model);
  const actionsWithSystem = `${actions}\n\n\n<rules>\n${systemPrompt}\n</rules>`;

  const system = {
    role: "system",
    content: actionsWithSystem,
  };

  const messages = [system, ...req.messages];

  const chatRoles = ["user", "assistant", "system"];

  return messages
    .filter((message) => !!message)
    .map((message) => ({
      ...message,
      role: chatRoles.includes(message.role) ? message.role : "tool",
    }));
}
