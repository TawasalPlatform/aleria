import { getChunks } from "@/app/(main)/agents/[id]/stream/actions";
import { Streaming } from "@/app/(main)/agents/[id]/stream/streaming";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import Link from "next/link";

export default async function Stream({ params }: { params: { id: string } }) {
  const initChunks = await getChunks(params.id);

  return (
    <div className="border-border/50 dark:border-border/30 bg-background absolute bottom-0 left-0 right-0 top-0 z-50 h-screen grow basis-[420px] flex-col border-l md:static md:z-0">
      <main className="flex h-full flex-col">
        <header className="border-border/50 dark:border-border/30 flex items-center justify-between border-b py-1 pl-4 pr-1">
          <h3 className="text-lg font-semibold">Transcript</h3>

          <Button variant="ghost" size="sm" asChild>
            <Link href={`/agents/${params.id}`}>
              <X size={16} />
            </Link>
          </Button>
        </header>

        <Streaming agentId={params.id} initChunks={initChunks} />
      </main>
    </div>
  );
}
