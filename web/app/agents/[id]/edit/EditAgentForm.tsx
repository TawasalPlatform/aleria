import { Agent } from "@/types/common";
import { Input, Label } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/app/agents/[id]/edit/SubmitButton";
import { getExpSystemPrompt } from "@/components/Chat/prompts";

interface CreateAgentFormProps {
  onSubmit: (formData: FormData) => void;
  agent: Agent;
  // onDelete: (name: string) => void;
}

export default function EditAgentForm(props: CreateAgentFormProps) {
  const {
    onSubmit,
    agent,
  } = props;
  const { knowledge, name, instructions, description, actions_prompt } = agent || {};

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
          value={actions_prompt ? actions_prompt : getExpSystemPrompt(
            knowledge?.map(({ doc_id }) => doc_id) || [],
          )}
          readOnly
          className="min-h-[250px]"
          name="actions_prompt"
          placeholder="Define actions for your agent"
        />
      </div>
      {/*<div className="flex flex-col gap-2">*/}
        {/*<Label>Knowledge</Label>*/}
        {/*<UploadChatKnowledge*/}
        {/*  isLoading={isFilesLoading}*/}
        {/*  setIsLoading={setIsFilesLoading}*/}
        {/*  setAgent={setAgent}*/}
        {/*  agent={agent}*/}
        {/*/>*/}

        {/*{_.uniqBy(agent.knowledge, "name").map((item) => (*/}
        {/*  <span*/}
        {/*    className="text-xs p-1 py-2 border rounded inline-flex text-muted-foreground items-center whitespace-nowrap"*/}
        {/*    key={item.doc_id}*/}
        {/*  >*/}
        {/*    <File size={16} className="mr-1" />*/}
        {/*    {item.name}*/}
        {/*    <X size={16} className="mr-1" onClick={() => onDelete(item.name)} />*/}
        {/*  </span>*/}
        {/*))}*/}
      {/*</div>*/}
      <SubmitButton />
    </form>
  );
}
