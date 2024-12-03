import { getChatsList, getMe } from "@/app/actions";
import Link from "next/link";

import { HeaderTitle } from "@/components/header-title";
import { cn } from "@/lib/utils";
import { Chat } from "@aleria/db";

function Item({
  chat,
  // isShared,
  // isActive,
  // user,
}: {
  chat: Chat;
  // isShared: boolean;
  // isActive: boolean;
  // user: User;
}) {
  return (
    <Link
      href={`/flows/${chat.id}`}
      className={cn(
        "hover:bg-muted/50 group -mx-2 flex flex-col rounded-md px-3 py-4",
        // isActive && "bg-muted/50",
      )}
    >
      <span className="text-2xl">{chat.name}</span>
      <p>summary of this flow so far</p>
    </Link>
  );
}

export default async function Page() {
  const user = await getMe();
  const chats = await getChatsList();

  return (
    <main className="flex min-h-screen flex-col md:container md:flex-row md:gap-10 md:px-5">
      <div className="bg-background sticky top-10 z-10 w-full overflow-y-auto">
        <HeaderTitle
          paths={[
            {
              href: "/flows",
              title: "flows",
            },
          ]}
        />

        {chats.map((chat) => (
          <Item key={chat.id} chat={chat} />
        ))}
      </div>
    </main>
  );
}
