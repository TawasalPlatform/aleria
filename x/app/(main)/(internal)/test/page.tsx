"use client";

import { getCompletion } from "@/app/(main)/(internal)/test/actions";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { MessageBox } from "@/components/message-box";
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
