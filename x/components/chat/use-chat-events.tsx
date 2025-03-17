import { revalidateDataroomApp } from "@/app/(main)/[team]/notes/actions";
import { revalidateChat, revalidateStream } from "@/lib/chat/revalidate";
import { useSocketOn } from "@/lib/socket/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useChatEvents() {
  const { push, replace } = useRouter();

  useSocketOn("chat_cleared", async (payload) => {
    if (payload?.chatId) {
      console.log("clear history event with payload in chat: ", payload);

      revalidateChat(payload.chatId);
      toast.info("Messages have been deleted");
    }
  });

  useSocketOn("chat_deleted", async (payload) => {
    console.log("delete chat event with payload: ", payload);

    push("/notes");
  });

  useSocketOn("chat_repinned", async ({ chatId }: { chatId: string }) => {
    console.log("repinned chat with payload: ", { chatId });

    revalidateChat(chatId);
  });

  useSocketOn("chat_actions-edited", async (payload) => {
    console.log("edit chat's actions list event with payload: ", payload);
    const { chatId } = payload;

    toast.info("Chat info has been updated");

    revalidateChat(chatId);
  });

  useSocketOn("audio_transcripted", async (payload) => {
    console.log("audio transcripted event with payload: ", payload);
    const { chatId } = payload;

    revalidateStream(chatId);
  });

  useSocketOn("meeting_summarized", async (payload) => {
    console.log("audio summarized event with payload: ", payload);
    const { chatId } = payload;

    revalidateChat(chatId);
  });

  useSocketOn(
    "email_sent",
    async (payload: { chatId: string | null; to_email: string }) => {
      console.log("email event with payload: ", payload);

      if (payload?.chatId) {
        toast.success(
          `Email has been successfully sent to ${payload?.to_email}`,
        );
        revalidateChat(payload.chatId);
      }
    },
  );

  useSocketOn("message_removed", async (payload) => {
    console.log("message removed: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("dataroom_summarized", async (payload) => {
    console.log("summarized file event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("dataroom_uploaded", async (payload) => {
    console.log("uploaded file event with payload: ", { payload });
    if (payload?.chatId) {
      revalidateDataroomApp(payload.chatId);
    }
  });

  useSocketOn("file_copied", async (payload) => {
    console.log("copied file event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("folder_created", async (payload) => {
    console.log("folder created event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("file_deleted", async (payload) => {
    console.log("folder created event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("file_moved", async (payload) => {
    console.log("file moved event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("file_renamed", async (payload) => {
    console.log("file renamed event with payload: ", { payload });

    revalidateChat(payload.chatId);
  });

  useSocketOn("messages_forwarded", async (payload: { forwardTo: string }) => {
    console.log(`messages forwarded to: ${payload.forwardTo}, redirecting..`);

    const targetLink =
      payload?.forwardTo === "feed" ? "/feed" : `/chats/${payload?.forwardTo}`;
    push(targetLink);
  });

  useSocketOn("report_finished", async (payload) => {
    replace(`/${payload.teamId}/reports/${payload.chatId}`);
  });
}
