import { api } from "@/lib/hono-client";
import { Message } from "@aleria/db";

export async function get({ chatId }: { chatId?: string }): Promise<Message[]> {
  const res = await api().messages[":chatId?"].$get({ param: { chatId } });

  return (await res.json()).messages as Message[];
}
