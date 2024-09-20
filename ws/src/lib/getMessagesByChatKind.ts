import { getActionsSystemPrompt } from "@aleria/actions/src";
import { getBooksActionPrompt } from "@aleria/actions/src/books";
import { getCalendarActionsPrompt } from "@aleria/actions/src/calendar";
import { getDataroomActionsPrompt } from "@aleria/actions/src/dataroom";
import { getNotesActionPrompt } from "@aleria/actions/src/notes";
import { get as getSystemPrompt } from "@aleria/actions/src/system";
import { getWorkspaceActionPrompt } from "@aleria/actions/src/workspaces";
import type { ChatKind, Model } from "@aleria/db";

type ChatMessage = {
  role: string;
  content: string;
};

type BaseRequest = {
  message: ChatMessage;
  messages: ChatMessage[];
  chatKind?: ChatKind | null;
  attachments?: string[];
  chatId: string | null;
  userId: string;
  model: Model;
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
  const { chatKind, chatId, message, userId, attachments, model } = req;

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
        attachments
          ?.map(
            (attachment) =>
              `image_url: ${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${encodeURIComponent(attachment)}`,
          )
          .join("; "),
    },
  ];

  if (model === "aleria2_5") {
    return messages.map((message) => ({
      ...message,
      role: ["user", "assistant", "system"].includes(message.role)
        ? message.role
        : "tool",
    }));
  }

  return messages;
}
