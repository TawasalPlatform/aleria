"use client";

import { Agent } from "@/types/common";
import { Input, Label } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/app/agents/[id]/edit/SubmitButton";
import { useEffect, useState } from "react";

interface CreateAgentFormProps {
  onSubmit: (formData: FormData) => void;
  agent: Agent;
}

export default function EditAgentForm(props: CreateAgentFormProps) {
  const {
    onSubmit,
    agent,
  } = props;
  const { name, instructions, description, actions_prompt } = agent || {};
  const [actions, setActions] = useState<string>(actions_prompt);

  useEffect(() => {
    setActions(actions_prompt);
  }, [agent]);

  return (
    <form action={onSubmit} className="space-y-4">
      <div className="flex flex-col gap-2">
        <Label>Name</Label>
        <Input
          defaultValue={name}
          name="name"
          placeholder="Name your AI"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Description</Label>
        <Input
          defaultValue={description}
          name="description"
          placeholder="Add short description about what it does"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Instructions</Label>
        <Textarea
          defaultValue={instructions}
          name="instructions"
          placeholder="What does it do? What it should behave like? What it should avoid doing? Better to start with You are..."
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Agent actions</Label>
        <Textarea
          value={actions}
          onChange={e => setActions(e.target.value)}
          className="min-h-[250px]"
          name="actions_prompt"
          placeholder="Define actions for your agent"
        />
      </div>
      <SubmitButton />
    </form>
  );
}
