import { getActionsSystemPrompt } from "@aleria/actions/src";
import { getBooksActionPrompt } from "@aleria/actions/src/books";
import { getCalendarActionsPrompt } from "@aleria/actions/src/calendar";
import { getDataroomActionsPrompt } from "@aleria/actions/src/dataroom";
import { getNotesActionPrompt } from "@aleria/actions/src/notes";
import { get as getSystemPrompt } from "@aleria/actions/src/system";
import { getWorkspaceActionPrompt } from "@aleria/actions/src/workspaces";
import type { Attached, ChatKind } from "@aleria/db";

type ChatMessage = {
  role: string;
  content: string;
};

type BaseRequest = {
  message: ChatMessage;
  messages: ChatMessage[];
  chatKind?: ChatKind | null;
  attached?: Attached[];
  chatId: string | null;
  userId: string;
};

const appsToGetPrompt = {
  dataroom: getDataroomActionsPrompt,
  meeting: getCalendarActionsPrompt,
  workspace: getWorkspaceActionPrompt,
  notes: getNotesActionPrompt,
  books: getBooksActionPrompt,
  default: getActionsSystemPrompt,
};

async function getActionsByApp(
  userId: string,
  chatKind?: ChatKind | null,
  chatId?: string | null,
) {
  if (chatId && chatKind) {
    return await appsToGetPrompt[chatKind](chatId);
  }

  return appsToGetPrompt.default(userId);
}

export async function getMessagesByChatKind(req: BaseRequest) {
  const { chatKind, chatId, message, userId, attached } = req;

  const { content, role } = message;

  const actions = {
    role: "system",
    content: await getActionsByApp(userId, chatKind, chatId),
  };

  const system = {
    role: "system",
    content: getSystemPrompt(),
  };

  const messages = [
    actions,
    system,
    ...req.messages,
    {
      role,
      content:
        content +
        attached?.map(({ link, name }) => `image_url: ${link}`).join("; "),
    },
  ];

  return messages;
}
