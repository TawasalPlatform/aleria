import { getChunks } from "@/app/(main)/agents/[id]/stream/actions";
import { Streaming } from "@/app/(main)/agents/[id]/stream/streaming";
import { auth } from "@/auth";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import Link from "next/link";

export default async function Stream({ params }: { params: { id: string } }) {
  const initChunks = await getChunks(params.id);
  const user = (await auth())?.user;

  return (
    <div className="border-border/50 bg-background absolute bottom-0 left-0 right-0 top-0 z-50 h-screen grow basis-[420px] overflow-hidden border-l md:static md:z-0 md:max-w-[420px]">
      <main className="flex h-full flex-col">
        <header className="border-border/50 flex items-center justify-between border-b py-1 pl-4 pr-1">
          <h3 className="text-lg font-semibold">Transcript</h3>

          <Button variant="ghost" size="sm" asChild>
            <Link href={`/agents/${params.id}`}>
              <X size={16} />
            </Link>
          </Button>
        </header>

        <Streaming
          agentId={params.id}
          initChunks={initChunks}
          userId={user?.id || ""}
        />
      </main>
    </div>
  );
}
