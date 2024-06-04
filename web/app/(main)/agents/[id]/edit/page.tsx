import { getAgent } from "@/app/actions";

import EditAgentForm from "@/app/(main)/agents/[id]/edit/form";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import Link from "next/link";

import { editAgent } from "@/app/(main)/agents/[id]/edit/actions";

export default async function Edit({ params }: { params: { id: string } }) {
  const agent = await getAgent(params.id);

  return (
    agent && (
      <div className="h-dvh basis-[420px] grow border-l border-border/50 dark:border-border/30 absolute md:static z-50 md:z-0 bg-background top-0 bottom-0 right-0 left-0">
        <main className="flex w-full">
          <div className="flex flex-col md:flex-row w-full sm:flex-col sm:overflow-scroll">
            <section className="flex-col md:flex w-full">
              <header className="flex items-center justify-between border-b border-border/50 dark:border-border/30 py-1 pl-4 pr-1">
                <h3 className="text-lg font-semibold">Settings</h3>

                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/agents/${params.id}`}>
                    <X size={16} />
                  </Link>
                </Button>
              </header>

              <section className="py-2 px-4">
                <EditAgentForm
                  onSubmit={editAgent.bind(null, agent)}
                  agent={agent}
                />
              </section>
            </section>
          </div>
        </main>
      </div>
    )
  );
}
