import { getActionsSystemPrompt } from "@aleria/actions/src";
import { getBooksActionPrompt } from "@aleria/actions/src/books";
import { getCalendarActionsPrompt } from "@aleria/actions/src/calendar";
import { getDataroomActionsPrompt } from "@aleria/actions/src/dataroom";
import { getNotesActionPrompt } from "@aleria/actions/src/notes";
import { thinkingMessagesByModel } from "@aleria/actions/src/resolve_task/resolve_task";
import { getSystemPrompt } from "@aleria/actions/src/system";
import { getWorkspaceActionPrompt } from "@aleria/actions/src/workspaces";
import type { ChatKind, Model, ThinkingModel } from "@aleria/db";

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

async function getActionsByAppOrModel({
  userId,
  chatKind = null,
  chatId = null,
  model,
}: {
  userId: string;
  chatKind?: ChatKind | null;
  chatId?: string | null;
  model?: Model;
}) {
  if (model?.startsWith("aleria_t")) {
    return "";
  }

  if (chatId && chatKind) {
    return await appsToGetPrompt[chatKind](chatId);
  }

  return await appsToGetPrompt.default(userId);
}

export async function getMessagesByChatKind(req: BaseRequest) {
  const { chatKind, chatId, message, userId, attachments, model } = req;

  const { content, role } = message;

  const actions = {
    role: "system",
    content: await getActionsByAppOrModel({ userId, chatKind, chatId, model }),
  };

  const system = {
    role: "system",
    content: getSystemPrompt(model),
  };

  const messages = [
    actions,
    system,
    ...(model.startsWith("aleria_t")
      ? thinkingMessagesByModel[model as ThinkingModel]
      : []),
    ...req.messages,
    {
      role,
      content:
        content +
        (attachments
          ?.map((attachment) => `image_url: ${attachment}`)
          .join("; ") || ""),
    },
  ];

  if (model.includes("2_5")) {
    return messages.map((message) => ({
      ...message,
      role: ["user", "assistant", "system"].includes(message.role)
        ? message.role
        : "tool",
    }));
  }

  return messages;
}
