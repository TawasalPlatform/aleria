import { revalidateFeed } from "@/lib/chat/revalidate";
import logger from "@/lib/logger";
import { useSocketOn } from "@/lib/socket/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useUserEvents(feed: boolean | undefined) {
  const router = useRouter();

  if (feed) {
    useSocketOn(
      "dataroom_summarized",
      async (payload: { fileName: string; userId: string; doc_id: string }) => {
        logger.log("summarized file event with payload: ", { payload });

        revalidateFeed();
      },
    );

    useSocketOn(
      "dataroom_uploaded",
      async (payload: {
        fileName: string;
        userId: string;
        files: string[];
      }) => {
        logger.log("uploaded file event with payload: ", { payload });

        revalidateFeed();
      },
    );

    useSocketOn(
      "user_joined",
      async (payload: { email: string; userId: string; chatId?: string }) => {
        logger.log("user joined: ", { payload });

        revalidateFeed();
      },
    );

    useSocketOn(
      "workspace_plan",
      async (payload: {
        chatId: string;
        workspaceId: string;
        userId: string;
      }) => {
        logger.log("workspace planned: ", { payload });

        revalidateFeed();
      },
    );

    useSocketOn(
      "workspace_updated",
      async (payload: { workspaceId: string }) => {
        logger.log("updates in workspace: ", { payload });

        revalidateFeed();
      },
    );

    useSocketOn(
      "memory_updated",
      async (payload: { user_id: string; status: string }) => {
        logger.log("updated memory event with payload: ", { payload });

        if (payload.status === "success") {
          toast.success("Memory updated");
        }

        if (payload.status === "error") {
          toast.error("Error updating memory");
        }
        revalidateFeed();
      },
    );

    useSocketOn(
      "expand_history",
      async (payload: { messageIds: string[]; id: string }) => {
        logger.log("expanded history event with payload: ", { payload });
        revalidateFeed();
      },
    );

    useSocketOn(
      "shrink_history",
      async (payload: { messageIds: string[]; id: string }) => {
        logger.log("shrink history event with payload: ", { payload });
        revalidateFeed();
      },
    );

    useSocketOn("chat_cleared", async (payload: { chatId: string | null }) => {
      if (payload?.chatId === null) {
        logger.log("clear history event with payload: ", { payload });

        toast.info("Messages have been deleted");
        revalidateFeed();
      }
    });

    useSocketOn(
      "message_removed",
      async (payload: { id: string; model: string; userId: string }) => {
        logger.log("message removed: ", { payload });

        revalidateFeed();
      },
    );

    useSocketOn(
      "dataroom_open",
      async (payload: {
        actionParams: string;
        userId: string;
        chatId: string;
      }) => {
        logger.log("dataroom app opened: ", { payload });

        router.push("/dataroom");
      },
    );

    useSocketOn(
      "email_sent",
      async (payload: { to_email: string; chatId: string | null }) => {
        if (!payload?.chatId) {
          toast.success(
            `Email has been successfully sent to ${payload?.to_email}`,
          );
          revalidateFeed();
        }
      },
    );

    useSocketOn("new_reflection", async () => {
      await revalidateFeed();
    });
  }
}
