"use client";

import { SubmitButton } from "@/app/agents/[id]/edit/submit-button";
import { Input, Label } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Agent } from "@/types/common";
import { useEffect, useState } from "react";

interface CreateAgentFormProps {
  onSubmit: (formData: FormData) => void;
  agent: Agent;
}

export default function EditAgentForm(props: CreateAgentFormProps) {
  const { onSubmit, agent } = props;
  const { name, actionsPrompt } = agent || {};
  const [actions, setActions] = useState<string>(actionsPrompt);

  useEffect(() => {
    setActions(actionsPrompt);
  }, [agent, actionsPrompt]);

  return (
    <form action={onSubmit} className="space-y-4">
      <div className="flex flex-col gap-2">
        <Label>Name</Label>
        <Input
          defaultValue={name || ""}
          name="name"
          placeholder="Name your AI"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Actions</Label>
        <Textarea
          value={actions}
          onChange={(e) => setActions(e.target.value)}
          rows={25}
          name="actionsPrompt"
          placeholder="Define actions for your agent"
        />
      </div>
      <SubmitButton>Save</SubmitButton>
    </form>
  );
}
