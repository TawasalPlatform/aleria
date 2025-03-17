import { EmailList } from "@/app/(main)/[team]/mail/list";
import { getMe } from "@/app/actions";
import { generateEmbedding } from "@/lib/generate-embedding";
import { getChats, getChatsCount, getGmailsByUserId } from "@aleria/db";

export default async function MailPage(props: {
  searchParams?: Promise<{
    query?: string;
    offset?: string;
  }>;
}) {
  const user = await getMe();

  const searchParams = await props.searchParams;

  const params = new URLSearchParams(searchParams);
  const query = params.get("search") || "";
  const offset = Number(params.get("offset")) || 20;

  const embedding = await generateEmbedding("query", [query]);

  // fixme no search
  const chats = await getChats(user.id, "mail");
  const count = await getChatsCount(user.id, "mail");

  const tokens = await getGmailsByUserId(user.id);

  return (
    <main className="flex flex-col">
      <div className="flex flex-col px-4 md:container md:h-full md:flex-row md:gap-4 md:px-4">
        <div className="max-w-1/3 h-max basis-1/3">
          <EmailList
            key={offset}
            user={user}
            chats={chats}
            count={count}
            query={query}
            offset={offset}
            tokens={tokens}
          />
        </div>
        <section className="flex flex-col text-center md:basis-2/3"></section>
      </div>
    </main>
  );
}
