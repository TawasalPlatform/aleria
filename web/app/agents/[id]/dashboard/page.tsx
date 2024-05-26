import { getAgent } from "@/app/actions";
import Canvas from "@/app/agents/[id]/dashboard/canvas";
import Widget from "@/app/agents/[id]/dashboard/widget";
import { Button } from "@/components/ui/button";
import { agentsWidgets, db } from "@aleria/drizzle";
import { Slot } from "@radix-ui/react-slot";
import { eq } from "drizzle-orm";
import { X } from "lucide-react";
import Link from "next/link";

export default async function Dashboard({
  params,
}: {
  params: { id: string };
}) {
  const agent = await getAgent(params.id);

  const widgets = await db.query.agentsWidgets.findMany({
    where: eq(agentsWidgets.agentId, params.id),
  });

  return (
    agent && (
      <div className="h-dvh min-w-[550px] basis-[420px] overflow-hidden border-l border-border/50 grow absolute md:static z-50 md:z-0 bg-background md:bg-card top-0 bottom-0 right-0 left-0">
        <div className="flex h-full flex-col">
          <header className="flex items-center justify-between border-b border-border/50 py-1 px-4">
            <h3 className="text-lg font-semibold">Dashboard</h3>
            <Button variant="ghost" size="sm" asChild>
              <Link href={`/agents/${params.id}`}>
                <X size={16} />
              </Link>
            </Button>
          </header>
          <Slot className="grow py-2 px-4 w-full h-full relative overflow-auto">
            <Canvas>
              {widgets.map(({ content, id }) => (
                <Widget content={content} id={id} key={id} agent={agent} />
              ))}
            </Canvas>
          </Slot>
        </div>
      </div>
    )
  );
}
