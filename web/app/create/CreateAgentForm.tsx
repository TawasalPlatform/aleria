import { Agent } from "@/types/common";
import { Input, Label } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import _ from "lodash";
import { File, X } from "lucide-react";
import { SubmitButton } from "@/app/create/SubmitButton";
import { ReadonlyURLSearchParams } from "next/navigation";
import { UploadChatKnowledge } from "@/components/upload-chat-knowledge";
import { Dispatch, SetStateAction } from "react";

interface CreateAgentFormProps {
  onSubmit: (formData: FormData) => void;
  agent: Agent;
  handleSearch: (key: keyof Agent, term: string) => void;
  searchParams: ReadonlyURLSearchParams;
  isFilesLoading: boolean;
  setIsFilesLoading: Dispatch<SetStateAction<boolean>>;
  setAgent: Dispatch<SetStateAction<Agent>>;
  onDelete: (name: string) => void;
}

export default function CreateAgentForm(props: CreateAgentFormProps) {
  const {
    onSubmit,
    agent,
    handleSearch,
    searchParams,
    isFilesLoading,
    setIsFilesLoading,
    setAgent,
    onDelete,
  } = props;

  return (
    <form action={onSubmit} className="space-y-4">
      <div className="flex flex-col gap-2">
        <Label>Name</Label>
        <Input
          onChange={(e) => {
            handleSearch("name", e.target.value);
          }}
          defaultValue={searchParams.get("name")?.toString()}
          name="name"
          placeholder="Name your AI"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Description</Label>
        <Input
          onChange={(e) => {
            handleSearch("description", e.target.value);
          }}
          defaultValue={searchParams.get("description")?.toString()}
          name="description"
          placeholder="Add short description about what it does"
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Instructions</Label>
        <Textarea
          onChange={(e) => {
            handleSearch("instructions", e.target.value);
          }}
          defaultValue={searchParams.get("instructions")?.toString()}
          name="instructions"
          placeholder="What does it do? What it should behave like? What it should avoid doing? Better to start with You are..."
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label>Knowledge</Label>
        <UploadChatKnowledge
          isLoading={isFilesLoading}
          setIsLoading={setIsFilesLoading}
          setAgent={setAgent}
          agent={agent}
        />

        {_.uniqBy(agent.knowledge, "name").map((item) => (
          <span
            className="text-xs p-1 py-2 border rounded inline-flex text-muted-foreground items-center whitespace-nowrap"
            key={item.doc_id}
          >
            <File size={16} className="mr-1" />
            <span className="max-w-3/4 overflow-x-scroll">{item.name}</span>
            <X size={16} className="mr-1" onClick={() => onDelete(item.name)} />
          </span>
        ))}
      </div>
      <SubmitButton isFilesLoading={isFilesLoading} />
    </form>
  );
}
