import { createWorkspace } from "@/app/(main)/workspaces/actions";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { SubmitButton } from "@/components/submit-button";
import { ChevronRight } from "lucide-react";

export default async function CreateWorkspace() {
  return (
    <form
      action={createWorkspace}
      className="flex h-screen flex-col items-center justify-center"
    >
      <section className="container">
        <AutoTextarea
          required
          name="prompt"
          className="text-primary min-h-24 w-full border-none px-11 text-center text-4xl font-semibold focus-visible:ring-transparent md:min-h-[50px]"
          autoFocus
          rows={1}
          rowLimit={20}
          placeholder="what will we build today?"
        />
        <footer className="sticky bottom-0 left-0 right-0 mt-auto flex pb-16 pt-4">
          <SubmitButton size="lg" className="mx-auto rounded-full">
            let&apos;s build <ChevronRight size={18} />
          </SubmitButton>
        </footer>
      </section>
    </form>
  );
}
