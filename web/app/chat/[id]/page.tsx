import { get } from "@/app/actions";
import Chat from "@/components/Chat";
import { headers } from "next/headers";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const agent = await get(params.id);

  return <>{agent && <Chat agent={agent} />}</>;
}
