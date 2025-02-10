import OneIhc from "@/app/(main)/fluid/oneihc";
import { getMe, getWorkspacesList } from "@/app/actions";
import { Chat } from "@/components/chat";
import { SelectProvider } from "@/lib/chat/select";
import { getChats, getFeed } from "@aleria/db";

export default async function Feed() {
  const user = await getMe();

  const messages = await getFeed(user.id);
  const chatList = await getChats(user.id);
  const workspaces = await getWorkspacesList();

  return (
    <SelectProvider workspaces={workspaces} chatList={chatList}>
      {/* {user.roles.includes("1ihc") && (
        <a
          className={cn(
            "h-50 mt-8 flex flex-col items-stretch justify-between overflow-clip rounded-lg bg-blue-400/20 p-3 md:container",
          )}
          href="https://1ihc.aleria.com"
        >
          Find everything you need within the IHC universe
        </a>
      )} */}
      <Chat
        feed
        rights="chat"
        user={user}
        initialMessages={messages}
        hints={
          user.roles.includes("1ihc") ? (
            <section className="max-w-[97vw]">
              <h1 className="leading-12 mb-4 flex basis-1/3 flex-col justify-end px-3 text-4xl font-light">
                Find everything
                <br /> you need within
                <br /> <span className="font-semibold">the IHC universe</span>
              </h1>
              <OneIhc />
            </section>
          ) : undefined
        }
      />
    </SelectProvider>
  );
}
