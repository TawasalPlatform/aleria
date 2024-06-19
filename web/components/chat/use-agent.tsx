import { revalidateAgent, revalidateStream } from "@/lib/chat/actions";
import logger from "@/lib/logger";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

type Socket = {
  on: (event: string, cb: (payload: { agentId: string }) => void) => void;
};

export function useAgentEvents(agentId: string, socket: Socket) {
  const { replace } = useRouter();

  socket.on("chat:cleared", async (payload) => {
    logger.log("clear history event with payload: ", payload);

    const { agentId } = payload;

    if (agentId === agentId) {
      revalidateAgent(agentId);

      toast.info("Chat history has been cleared");
    }
  });

  socket.on("agent:deleted", async (payload) => {
    logger.log("delete agent event with payload: ", payload);

    const { agentId } = payload;

    if (agentId === agentId) {
      toast.info("Agent has been deleted");

      replace("/");
    }
  });

  socket.on("agent:actions-edited", async (payload) => {
    logger.log("edit agent's actions list event with payload: ", payload);

    const { agentId } = payload;

    if (agentId === agentId) {
      toast.info("Agent info has been updated");

      revalidateAgent(agentId);
    }
  });

  socket.on("audio:transcripted", async (payload) => {
    logger.log("audio transcripted event with payload: ", payload);

    revalidateStream(agentId);
  });

  socket.on("audio:summarized", async (payload) => {
    logger.log("audio summarized event with payload: ", payload);

    revalidateAgent(agentId);
  });
}
