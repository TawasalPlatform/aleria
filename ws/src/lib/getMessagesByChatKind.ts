import { getActionsSystemPrompt } from "@aleria/actions/src";
import { getBooksActionPrompt } from "@aleria/actions/src/books";
import { getCalendarActionsPrompt } from "@aleria/actions/src/calendar";
import { getDataroomActionsPrompt } from "@aleria/actions/src/dataroom";
import { getMailActionsPrompt } from "@aleria/actions/src/mail";
import { getNotesActionPrompt } from "@aleria/actions/src/notes";
import {
  getLiteActionsPrompt,
  getProActionsPrompt,
} from "@aleria/actions/src/subscriptions";
import { getSystemPrompt } from "@aleria/actions/src/system";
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
  voiceLang?: string | null;
  subscription?: string | null;
};

type Subscription = "lite" | "pro" | "ultimate" | "enterprise";

const appsActionsPrompts = {
  dataroom: getDataroomActionsPrompt,
  meeting: getCalendarActionsPrompt,
  workspace: getWorkspaceActionPrompt,
  notes: getNotesActionPrompt,
  books: getBooksActionPrompt,
  mail: getMailActionsPrompt,
  default: getActionsSystemPrompt,
};

const subsActionsPrompts = {
  lite: getLiteActionsPrompt,
  pro: getProActionsPrompt,
  ultimate: getProActionsPrompt,
  enterprise: getProActionsPrompt,
};

async function getActionsByAppOrSub({
  chatKind = null,
  chatId = null,
  subscription = null,
  model,
}: {
  chatKind?: ChatKind | null;
  chatId?: string | null;
  subscription?: string | null;
  model: Model;
}) {
  if (model === "aleria_th") {
    return;
  }
  if (subscription) {
    return await subsActionsPrompts[subscription as Subscription]();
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
  const {
    chatKind,
    chatId,
    message,
    attachments,
    model,
    subscription,
    voiceLang,
  } = req;
  const { content, role } = message;

  const actions = await getActionsByAppOrSub({
    chatKind,
    chatId,
    subscription,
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
