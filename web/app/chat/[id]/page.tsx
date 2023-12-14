import { redirect } from "next/navigation";

export default async function ChatPage({ params }: { params: { id: string } }) {
  return redirect(`/chat/${params.id}/knowledge`);
}
