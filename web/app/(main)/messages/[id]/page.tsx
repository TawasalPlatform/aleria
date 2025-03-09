import { api } from "@/api-client";
import { AiMessage } from "@/components/chat/ai-message";
import { UserMessage } from "@/components/chat/user-message";

export default async function Message({ params }: { params: { id: string } }) {
  const res = await api().messages.messages[":messageId"].$get({
    param: { messageId: params.id },
  });

  if (!res.ok) throw Error(await res.text());

  const { message } = await res.json();

  return (
    <section className="mx-auto my-auto py-6">
      {["user"].includes(message.role) && (
        // @ts-expect-error im lazy
        <UserMessage {...message} />
      )}
      {["assistant", "reflection"].includes(message.role) && (
        // @ts-expect-error im lazy
        <AiMessage isExpanded rights="read" {...message} />
      )}
    </section>
  );
}
