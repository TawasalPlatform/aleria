import { getActionsSystemPrompt } from "@aleria/actions/src";
import { getCalendarActionsPrompt } from "@aleria/actions/src/calendar";
import { getDataroomActionsPrompt } from "@aleria/actions/src/dataroom";
import { getNotesActionPrompt } from "@aleria/actions/src/notes";
import { get as getSystemPrompt } from "@aleria/actions/src/system";
import { getWorkspaceActionPrompt } from "@aleria/actions/src/workspaces";
import type { ChatKind } from "@aleria/db";

type ChatMessage = {
  role: string;
  content: string;
};

type BaseRequest = {
  message: ChatMessage;
  messages: ChatMessage[];
  chatKind?: ChatKind;
  chatId: string | null;
};

const appsToGetPrompt = {
  dataroom: getDataroomActionsPrompt,
  meeting: getCalendarActionsPrompt,
  workspace: getWorkspaceActionPrompt,
  notes: getNotesActionPrompt,
  default: getActionsSystemPrompt,
};

async function getActionsByApp(chatKind?: ChatKind, chatId?: string | null) {
  if (chatId && chatKind) {
    return await appsToGetPrompt[chatKind](chatId);
  }

  return appsToGetPrompt.default();
}

export async function getMessagesByChatKind(req: BaseRequest) {
  const { chatKind, chatId, message } = req;

  const actions = {
    role: "system",
    content: await getActionsByApp(chatKind, chatId),
  };

  const system = {
    role: "system",
    content: getSystemPrompt(),
  };

  const messages = [...req.messages, actions, system, message];

  return messages;
}
