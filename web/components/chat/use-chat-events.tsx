import { revalidateDataroomApp } from "@/app/(main)/notes/actions";
import {
  revalidateChat,
  revalidateFeed,
  revalidateStream,
} from "@/lib/chat/revalidate";
import logger from "@/lib/logger";
import { useSocketOn } from "@/lib/socket/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useChatEvents({ chatId }: { chatId?: string }) {
  const { push } = useRouter();

  useSocketOn("go_to", async (payload) => {
    console.log({ payload });
  });

  useSocketOn("collab_kick", (payload) => {
    revalidateFeed();

    if (chatId === payload.chatId) {
      push("/feed");
    }
  });

  useSocketOn("chat_cleared", async (payload) => {
    if (payload?.chatId) {
      logger.log("clear history event with payload in chat: ", payload);

      revalidateChat(payload.chatId);
      toast.info("Messages have been deleted");
    }
  });

  useSocketOn("chat_name_updated", async (payload) => {
    if (payload.name) {
      logger.log("update chat name with payload: ", payload);

      revalidateChat(payload.chatId);
    }
  });

  useSocketOn("chat_deleted", async (payload) => {
    logger.log("delete chat event with payload: ", payload);

    push("/notes");
  });

  useSocketOn("chat_repinned", async ({ chatId }: { chatId: string }) => {
    logger.log("repinned chat with payload: ", { chatId });

    revalidateChat(chatId);
  });

  useSocketOn("chat_actions-edited", async (payload) => {
    logger.log("edit chat's actions list event with payload: ", payload);
    const { chatId } = payload;

    toast.info("Chat info has been updated");

    revalidateChat(chatId);
  });

  useSocketOn("audio_transcripted", async (payload) => {
    logger.log("audio transcripted event with payload: ", payload);
    const { chatId } = payload;

    revalidateStream(chatId);
  });

  useSocketOn("meeting_summarized", async (payload) => {
    logger.log("audio summarized event with payload: ", payload);
    const { chatId } = payload;

    revalidateChat(chatId);
  });

  useSocketOn(
    "email_sent",
    async (payload: { chatId: string | null; to_email: string }) => {
      logger.log("email event with payload: ", payload);

      if (payload?.chatId) {
        toast.success(
          `Email has been successfully sent to ${payload?.to_email}`,
        );
        revalidateChat(payload.chatId);
      }
    },
  );

  useSocketOn("message_removed", async (payload) => {
    logger.log("message removed: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("dataroom_summarized", async (payload) => {
    logger.log("summarized file event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("dataroom_uploaded", async (payload) => {
    logger.log("uploaded file event with payload: ", { payload });
    if (payload?.chatId) {
      revalidateDataroomApp(payload.chatId);
    }
  });

  useSocketOn("csv_uploaded", async (payload) => {
    if (payload?.chatId) {
      revalidateDataroomApp(payload.chatId);
    }
  });

  useSocketOn("csv_converted", async (payload) => {
    if (payload?.chatId) {
      revalidateDataroomApp(payload.chatId);
    }
  });

  useSocketOn("workspace_completed", async (payload) => {
    logger.log("completed workspace event with payload: ", { payload });

    revalidateFeed();
  });

  useSocketOn("file_copied", async (payload) => {
    logger.log("copied file event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("folder_created", async (payload) => {
    logger.log("folder created event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("file_deleted", async (payload) => {
    logger.log("folder created event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("file_moved", async (payload) => {
    logger.log("file moved event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("file_renamed", async (payload) => {
    logger.log("file renamed event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("messages_forwarded", async (payload: { forwardTo: string }) => {
    logger.log(`messages forwarded to: ${payload.forwardTo}, redirecting..`);

    const targetLink =
      payload?.forwardTo === "feed" ? "/feed" : `/chats/${payload?.forwardTo}`;
    push(targetLink);
  });
}
