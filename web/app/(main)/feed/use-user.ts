import { revalidateFeed } from "@/lib/chat/revalidate";
import logger from "@/lib/logger";
import { useSocketOn } from "@/lib/socket/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useUserEvents(feed: boolean | undefined) {
  const router = useRouter();

  if (feed) {
    useSocketOn("dataroom_summarized", async (payload) => {
      logger.log("summarized file event with payload: ", { payload });

      revalidateFeed();
    });

    useSocketOn("csv_uploaded", () => {
      revalidateFeed();
    });

    useSocketOn("collab_add", () => {
      revalidateFeed();
    });

    useSocketOn("csv_converted", () => {
      revalidateFeed();
    });

    useSocketOn("dataroom_uploaded", async (payload) => {
      logger.log("uploaded file event with payload: ", { payload });

      revalidateFeed();
    });

    useSocketOn("connections_updated", async () => {
      revalidateFeed();
    });

    useSocketOn("workflow_completed", async (payload) => {
      logger.log("completed workflow event with payload: ", { payload });

      revalidateFeed();
    });

    useSocketOn(
      "user_joined",
      async (payload: { email: string; userId: string; chatId?: string }) => {
        logger.log("user joined: ", { payload });

        revalidateFeed();
      },
    );

    useSocketOn("workflow_plan", async (payload) => {
      logger.log("workflow planned: ", { payload });

      revalidateFeed();
    });

    useSocketOn("workflow_updated", async () => {
      logger.log("updates in workflow: ", {});

      revalidateFeed();
    });

    useSocketOn("memory_updated", async (payload) => {
      logger.log("updated memory event with payload: ", { payload });

      if (payload.status === "success") {
        toast.success("Memory updated");
      }

      if (payload.status === "error") {
        toast.error("Error updating memory");
      }
      revalidateFeed();
    });

    useSocketOn("expand_history", async (payload) => {
      logger.log("expanded history event with payload: ", { payload });
      revalidateFeed();
    });

    useSocketOn("shrink_history", async (payload) => {
      logger.log("shrink history event with payload: ", { payload });
      revalidateFeed();
    });

    useSocketOn("chart_changed", async (payload) => {
      logger.log("change chart type event with payload: ", { payload });
      revalidateFeed();
    });

    useSocketOn("chat_cleared", async (payload) => {
      if (payload?.chatId === null) {
        logger.log("clear history event with payload: ", { payload });

        toast.info("Messages have been deleted");
        revalidateFeed();
      }
    });

    useSocketOn("message_removed", async (payload) => {
      logger.log("message removed: ", { payload });

      revalidateFeed();
    });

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

    useSocketOn("new_reflection", () => {
      revalidateFeed();
    });

    useSocketOn("workflow_completed", () => {
      revalidateFeed();
    });

    useSocketOn("upgrade_requested", () => {
      revalidateFeed();
    });

    useSocketOn(
      "messages_forwarded",
      async (payload: { forwardTo: string }) => {
        logger.log(
          `messages forwarded to: ${payload.forwardTo}, redirecting..`,
        );
        const targetLink =
          payload?.forwardTo === "feed"
            ? "/feed"
            : `/chats/${payload?.forwardTo}`;
        router.push(targetLink);
      },
    );
  }
}
