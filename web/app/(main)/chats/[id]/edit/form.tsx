import { SubmitButton } from "@/components/submit-button";
import { Input, Label } from "@/components/ui/input";
import { Chat } from "@/types/common";

interface CreateChatProps {
  onSubmit: (formData: FormData) => void;
  chat: Chat;
}

export default function EditChatForm(props: CreateChatProps) {
  const { onSubmit, chat } = props;
  const { name } = chat || {};

  return (
    <form action={onSubmit}>
      <div className="mb-4 flex flex-col gap-2">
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
