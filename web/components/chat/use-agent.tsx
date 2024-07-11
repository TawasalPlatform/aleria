import { revalidateAgent, revalidateStream } from "@/lib/chat/revalidate";
import logger from "@/lib/logger";
import { useSocketOn } from "@/lib/socket/client";
import { Agent } from "@/types/common";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export function useAgentEvents() {
  const { replace } = useRouter();

  useSocketOn("chat_cleared", async (payload: { agentId: string | null }) => {
    if (payload?.agentId) {
      logger.log("clear history event with payload in agent: ", payload);

      await revalidateAgent(payload.agentId);
      toast.info("Messages have been deleted");
    }
  });

  useSocketOn("agent_deleted", async (payload: Agent) => {
    logger.log("delete agent event with payload: ", payload);
    toast.info("Agent has been deleted");

    replace("/");
  });

  useSocketOn("agent_actions-edited", async (payload: { agentId: string }) => {
    logger.log("edit agent's actions list event with payload: ", payload);
    const { agentId } = payload;

    toast.info("Agent info has been updated");

    await revalidateAgent(agentId);
  });

  useSocketOn("audio_transcripted", async (payload: { agentId: string }) => {
    logger.log("audio transcripted event with payload: ", payload);
    const { agentId } = payload;

    await revalidateStream(agentId);
  });

  useSocketOn("audio_summarized", async (payload: { agentId: string }) => {
    logger.log("audio summarized event with payload: ", payload);
    const { agentId } = payload;

    await revalidateAgent(agentId);
  });

  useSocketOn(
    "message_removed",
    async (payload: {
      id: string;
      model: string;
      userId: string;
      agentId: string;
    }) => {
      logger.log("message removed: ", { payload });

      revalidateAgent(payload.agentId);
    },
  );
}
