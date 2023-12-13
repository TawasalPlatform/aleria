"use server";

import { Agent, Knowledge } from "@/types/common";
import { kv } from "@vercel/kv";
import { Message } from "ai";
import { revalidatePath } from "next/cache";

export async function create(id: string, formData: FormData, knowledge: Knowledge[]) {
  const name = formData.get("name");
  const description = formData.get("descriptions");
  const instructions = formData.get("instructions");

  const values = {
    id,
    name,
    description,
    instructions,
    knowledge,
    history: []
  };

  await kv.set(values.id, values);
  await kv.lpush("agents", { id: values.id, name: values.name });

  console.log("CREATED AGENT", values);

  revalidatePath("/");
}

export async function get(id: string) {
  return kv.get<Agent>(id);
}

export async function pushAgentHistory(id: string, message: Message) {
  await kv.rpush(`${id}:history`, message);
  revalidatePath("/chat/" + id);
  revalidatePath("/");
}

export async function setAgent(id: string, agent: Agent) {
  await kv.set(id, agent);
  revalidatePath("/chat/" + id);
  revalidatePath("/");
}

export async function del(id: string) {
  await kv.del(id);

  const agents = await kv.lrange<{ name: string; id: string }>("agents", 0, -1);
  const agentToDelete = agents.find((agent) => agent.id === id);

  if (agentToDelete) {
    await kv.lrem("agents", 0, agentToDelete);
  }

  revalidatePath("/chat/" + id);
  revalidatePath("/");
}
