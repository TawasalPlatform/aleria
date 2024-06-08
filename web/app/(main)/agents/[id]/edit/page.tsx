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
      <div className="border-border/50 dark:border-border/30 bg-background absolute bottom-0 left-0 right-0 top-0 z-50 h-dvh max-w-[420px] grow basis-[420px] border-l md:static md:z-0">
        <main className="flex w-full">
          <div className="flex w-full flex-col sm:flex-col sm:overflow-scroll md:flex-row">
            <section className="w-full flex-col md:flex">
              <header className="border-border/50 dark:border-border/30 flex items-center justify-between border-b py-1 pl-4 pr-1">
                <h3 className="text-lg font-semibold">Settings</h3>

                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/agents/${params.id}`}>
                    <X size={16} />
                  </Link>
                </Button>
              </header>

              <section className="px-4 py-2">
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
