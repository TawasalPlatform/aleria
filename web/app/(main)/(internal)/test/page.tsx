"use client";

import { getCompletion } from "@/app/(main)/(internal)/test/actions";
import { MessageBox } from "@/app/(main)/workspaces/[id]/message-box";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { SubmitButton } from "@/components/submit-button";
import { useFormState } from "react-dom";

export default function Testing() {
  const [formState, change] = useFormState(getCompletion, {
    status: "",
    message: "",
  });

  return (
    <form action={change} className="space-y-2 pt-20 md:container">
      <AutoTextarea name="content" className="max-w-prose" />
      <SubmitButton>Go!</SubmitButton>
      <MessageBox content={formState.message} />
    </form>
  );
}
