import { getActionsSystemPrompt } from "@aleria/actions/src";
import { getBooksActionPrompt } from "@aleria/actions/src/books";
import { getCalendarActionsPrompt } from "@aleria/actions/src/calendar";
import { getDataroomActionsPrompt } from "@aleria/actions/src/dataroom";
import { getMailActionsPrompt } from "@aleria/actions/src/mail";
import { getNotesActionPrompt } from "@aleria/actions/src/notes";
import { getSystemPrompt } from "@aleria/actions/src/system";
import { getThActionsPrompt } from "@aleria/actions/src/th";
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

const appsActionsPrompts = {
  dataroom: getDataroomActionsPrompt,
  meeting: getCalendarActionsPrompt,
  workspace: getWorkspaceActionPrompt,
  notes: getNotesActionPrompt,
  books: getBooksActionPrompt,
  mail: getMailActionsPrompt,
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
  model: Model;
}) {
  // fix: remove this shit
  if (model === "aleria_th") {
    return getThActionsPrompt();
  }

  if (chatId && chatKind) {
    return await appsActionsPrompts[chatKind](chatId);
  }

  return await appsActionsPrompts.default();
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
    ...req.messages,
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
