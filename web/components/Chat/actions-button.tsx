"use client";

import { addCustomAction } from "@/app/actions";
import logger from "@/lib/logger";
import { Agent } from "@/types/common";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface AddActionsBtn {
  agent: Agent;
  action: string;
}

export const AddActionBtn = ({ agent, action }: AddActionsBtn) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { actionsPrompt } = agent || {};

  const handleAddAction = async () => {
    if (!actionsPrompt.includes(action)) {
      try {
        setIsLoading(true);
        await addCustomAction(action, agent);
        toast("Agent's actions list updated");
      } catch (error) {
        logger.error("Cannot add action", { error });
        toast("An error occurred while updating actions list");
        throw error;
      } finally {
        setIsLoading(false);
      }
    } else {
      toast("This action is already on the list");
    }
  };

  return (
    <button
      className="ml-3 mt-2 text-muted-foreground/40 hover:text-muted-foreground transition-colors"
      onClick={handleAddAction}
    >
      {isLoading ? (
        <Loader2 size={20} className="animate-spin" />
      ) : (
        "Add to actions"
      )}
    </button>
  );
};
