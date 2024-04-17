import { getAgent } from "@/app/actions";

import EditAgentForm from "@/app/agents/[id]/edit/form";
import { Button } from "@/components/ui/button";
import { ResizablePanel } from "@/components/ui/resizable";
import { X } from "lucide-react";
import Link from "next/link";

import { editAgent } from "@/app/agents/[id]/edit/actions";

export default async function Edit({ params }: { params: { id: string } }) {
  const agent = await getAgent(params.id);

  const customizeAgent = editAgent.bind(null, agent);

  return (
    <ResizablePanel
      defaultSize={20}
      minSize={15}
      className="h-dvh absolute md:static z-50 md:z-0 bg-card top-0 bottom-0 right-0 left-0"
    >
      <main className="flex w-full">
        <div className="flex flex-col md:flex-row w-full sm:flex-col sm:overflow-scroll">
          <section className="flex-col md:flex md:bg-card w-full">
            <header className="flex items-center justify-between border-b border-border/50 py-1 px-4">
              <h3 className="text-lg font-semibold">Settings</h3>
              <Button variant="ghost" size="icon" asChild>
                <Link href={`/agents/${params.id}`}>
                  <X size={18} />
                </Link>
              </Button>
            </header>

            <section className="py-2 px-4">
              <EditAgentForm onSubmit={customizeAgent} agent={agent} />
            </section>
          </section>
        </div>
      </main>
    </ResizablePanel>
  );
}
