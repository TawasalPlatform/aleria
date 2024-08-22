import { AutoTextarea } from "@/components/chat/auto-textarea";
import { SubmitButton } from "@/components/submit-button";
import { ChevronRight } from "lucide-react";
import { createNewBook } from "../actions";

export default async function CreateBook() {
  return (
    <form
      action={createNewBook}
      className="flex h-screen flex-col items-center justify-center"
    >
      <section className="px-4 md:container">
        <div className="mx-auto flex w-full flex-col items-center gap-1 align-middle">
          <AutoTextarea
            required
            name="prompt"
            className="text-primary min-h-24 w-full border-none px-0 text-center text-4xl font-semibold focus-visible:ring-transparent md:min-h-[50px]"
            autoFocus
            rows={1}
            rowLimit={20}
            placeholder="what will we write today?"
          />
        </div>
        <footer className="sticky bottom-0 left-0 right-0 mt-auto flex flex-col items-center justify-center gap-4 pb-16 pt-4">
          <SubmitButton size="lg" className="rounded-full">
            let&apos;s write new story <ChevronRight size={18} />
          </SubmitButton>
        </footer>
      </section>
    </form>
  );
}
