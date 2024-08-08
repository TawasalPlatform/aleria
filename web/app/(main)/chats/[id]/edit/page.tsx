import { getChat } from "@/app/actions";

import EditChatForm from "@/app/(main)/chats/[id]/edit/form";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import Link from "next/link";

import { editChat } from "@/app/(main)/chats/[id]/edit/actions";

export default async function Edit({ params }: { params: { id: string } }) {
  const chat = await getChat(params.id);

  return (
    chat && (
      <div className="bg-background absolute bottom-0 left-0 right-0 top-0 z-50 h-dvh max-w-[420px] grow basis-[420px] pt-10 md:static md:z-0">
        <main className="flex w-full">
          <div className="flex w-full flex-col sm:flex-col sm:overflow-scroll md:flex-row">
            <section className="w-full flex-col md:flex">
              <header className="border-border/50 flex items-center justify-between border-b py-1 pl-4 pr-1">
                <h3 className="text-lg font-semibold">Settings</h3>

                <Button variant="ghost" size="sm" asChild>
                  <Link href={`/chats/${params.id}`}>
                    <X size={16} />
                  </Link>
                </Button>
              </header>

              <section className="px-4 py-2">
                <EditChatForm
                  onSubmit={editChat.bind(null, chat)}
                  chat={chat}
                />
              </section>
            </section>
          </div>
        </main>
      </div>
    )
  );
}
