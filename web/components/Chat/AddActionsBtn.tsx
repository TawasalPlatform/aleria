"use client";

import { addCustomAction } from "@/app/actions";
import { Agent } from "@/types/common";
import { toast } from "sonner";
import { useState } from "react";
import { Loader2 } from "lucide-react";

interface AddActionsBtn {
  agent: Agent;
  action: string;
}

export const AddActionBtn = ({ agent, action }: AddActionsBtn) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { actions_prompt } = agent || {};

  const handleAddAction = async () => {
    if (!actions_prompt.includes(action)) {
      try {
        setIsLoading(true);
        await addCustomAction(action, agent);
        toast("Agent's actions list updated");
      } catch (err) {
        console.log(err);
        toast("An error occurred while updating actions list");
        throw err;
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
      {isLoading ? <Loader2 size={20} className="animate-spin" /> : "Add to actions"}
    </button>
  )
}