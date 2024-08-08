import { revalidateChat, revalidateStream } from "@/lib/chat/revalidate";
import logger from "@/lib/logger";
import { useSocketOn } from "@/lib/socket/client";
import { Chat } from "@/types/common";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useChatEvents() {
  const { replace } = useRouter();

  useSocketOn("chat_cleared", async (payload: { chatId: string | null }) => {
    if (payload?.chatId) {
      logger.log("clear history event with payload in chat: ", payload);

      await revalidateChat(payload.chatId);
      toast.info("Messages have been deleted");
    }
  });

  useSocketOn("chat_deleted", async (payload: Chat) => {
    logger.log("delete chat event with payload: ", payload);
    toast.info("Chat has been deleted");

    replace("/");
  });

  useSocketOn("chat_repinned", async ({ chatId }: { chatId: string }) => {
    logger.log("repinned chat with payload: ", { chatId });

    await revalidateChat(chatId);
  });

  useSocketOn("chat_actions-edited", async (payload: { chatId: string }) => {
    logger.log("edit chat's actions list event with payload: ", payload);
    const { chatId } = payload;

    toast.info("Chat info has been updated");

    await revalidateChat(chatId);
  });

  useSocketOn("audio_transcripted", async (payload: { chatId: string }) => {
    logger.log("audio transcripted event with payload: ", payload);
    const { chatId } = payload;

    await revalidateStream(chatId);
  });

  useSocketOn("audio_summarized", async (payload: { chatId: string }) => {
    logger.log("audio summarized event with payload: ", payload);
    const { chatId } = payload;

    await revalidateChat(chatId);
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

  useSocketOn(
    "message_removed",
    async (payload: {
      id: string;
      model: string;
      userId: string;
      chatId: string;
    }) => {
      logger.log("message removed: ", { payload });

      revalidateChat(payload.chatId);
    },
  );

  useSocketOn(
    "dataroom_summarized",
    async (payload: { fileName: string; chatId: string; doc_id: string }) => {
      logger.log("summarized file event with payload: ", { payload });

      revalidateChat(payload.chatId);
    },
  );

  useSocketOn(
    "dataroom_uploaded",
    async (payload: { fileName: string; chatId: string; files: string[] }) => {
      logger.log("uploaded file event with payload: ", { payload });

      revalidateChat(payload.chatId);
    },
  );

  useSocketOn(
    "file_copied",
    async (payload: { fileName: string; chatId: string; files: string[] }) => {
      logger.log("copied file event with payload: ", { payload });

      revalidateChat(payload.chatId);
    },
  );

  useSocketOn(
    "folder_created",
    async (payload: { fileName: string; chatId: string; files: string[] }) => {
      logger.log("folder created event with payload: ", { payload });

      revalidateChat(payload.chatId);
    },
  );

  useSocketOn(
    "file_deleted",
    async (payload: { fileName: string; chatId: string; files: string[] }) => {
      logger.log("folder created event with payload: ", { payload });

      revalidateChat(payload.chatId);
    },
  );

  useSocketOn(
    "file_moved",
    async (payload: { fileName: string; chatId: string; files: string[] }) => {
      logger.log("file moved event with payload: ", { payload });

      revalidateChat(payload.chatId);
    },
  );

  useSocketOn(
    "file_renamed",
    async (payload: { fileName: string; chatId: string; files: string[] }) => {
      logger.log("file renamed event with payload: ", { payload });

      revalidateChat(payload.chatId);
    },
  );
}
