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
