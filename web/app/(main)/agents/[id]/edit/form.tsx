import { SubmitButton } from "@/app/(main)/agents/[id]/edit/submit-button";
import { Input, Label } from "@/components/ui/input";
import { Agent } from "@/types/common";

interface CreateAgentFormProps {
  onSubmit: (formData: FormData) => void;
  agent: Agent;
}

export default function EditAgentForm(props: CreateAgentFormProps) {
  const { onSubmit, agent } = props;
  const { name } = agent || {};

  return (
    <form action={onSubmit}>
      <div className="flex flex-col gap-2 mb-4">
        <Label>Name</Label>
        <Input
          defaultValue={name || ""}
          name="name"
          placeholder="Name your AI"
        />
      </div>
      <SubmitButton>Save</SubmitButton>
    </form>
  );
}
