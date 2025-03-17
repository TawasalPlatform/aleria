import { onboard } from "@/app/onboarding/actions";
import { AutoTextarea } from "@/components/chat/auto-textarea";
import { SubmitButton } from "@/components/submit-button";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { PropsWithChildren } from "react";

const aiClassName =
  "bg-muted/50 w-max max-w-[90vw] overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]";

const userClassName =
  "bg-primary w-max max-w-[90vw] ml-auto overflow-x-auto rounded-3xl px-3 py-2 md:max-w-[655px]";

function Message({
  className,
  children,
  isUser,
}: PropsWithChildren & { className?: string; isUser?: boolean }) {
  return (
    <p
      className={cn(
        isUser ? userClassName : aiClassName,
        "prose prose-slate dark:prose-invert text-xl font-medium",
        className,
      )}
    >
      {children}
    </p>
  );
}

export default function Onboarding() {
  return (
    <main className="flex h-screen flex-col p-4 pb-32 pt-10 md:container">
      <section className="flex flex-col gap-2 space-y-2 text-lg">
        <Message className="animate-fadeIn animation-delay-500 opacity-0">
          hello, i am aleria, an executive ai
        </Message>

        <Message className="animate-fadeIn animation-delay-2000 opacity-0">
          nice to meet you
        </Message>

        <Message className="animate-fadeIn animation-delay-3000 opacity-0">
          let's start by creating a <span className="text-primary">team</span>
        </Message>
      </section>
      <form
        action={onboard}
        className="animate-fadeIn animation-delay-4000 flex grow flex-col items-center justify-center opacity-0"
      >
        <section className="px-4 md:container">
          <div className="mx-auto flex w-full flex-col items-center gap-1 align-middle">
            <AutoTextarea
              required
              name="teamName"
              className="text-primary scrollbar-hide min-h-24 w-full border-none px-0 text-center text-4xl font-semibold focus-visible:ring-transparent md:min-h-[50px]"
              autoFocus
              rows={2}
              rowLimit={20}
              placeholder="how are we gonna call your team?"
            />
          </div>
          <footer className="bg-linear-to-b fixed bottom-0 left-0 right-0 mt-auto from-[#f9f9f90f] to-[#f9f9f9] py-10 text-center dark:from-[#04061200] dark:to-[#040612E6]">
            <SubmitButton size="lg" className="rounded-full px-6 text-base">
              create <ChevronRight size={20} className="mt-0.5" />
            </SubmitButton>
          </footer>
        </section>
      </form>
    </main>
  );
}
