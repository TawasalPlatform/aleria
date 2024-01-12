"use server";

import { Agent, Knowledge } from "@/types/common";
import { kv } from "@vercel/kv";
import { Message as AiMessage } from "ai";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

type Message = AiMessage & {
  source?: string | null;
};

export async function create(
  id: string,
  formData: FormData,
  knowledge: Knowledge[]
) {
  const user = headers().get("user");

  const name = formData.get("name");
  const description = formData.get("descriptions");
  const instructions = formData.get("instructions");

  const values = {
    id,
    name,
    description,
    instructions,
    knowledge,
    history: [],
  };

  await kv.set(`${user}:${values.id}`, values);
  await kv.lpush(`${user}:agents`, { id: values.id, name: values.name });

  console.log("CREATED AGENT", values);

  revalidatePath("/");
}

export async function get(id: string) {
  const user = headers().get("user");
  return kv.get<Agent>(`${user}:${id}`);
}

export async function getAgentList() {
  const user = headers().get("user");
  return await kv.lrange<{ name: string; id: string }>(
    `${user}:agents`,
    0,
    100
  );
}

export async function pushAgentHistory(id: string, message: Message) {
  const user = headers().get("user");
  await kv.rpush(`${user}:${id}`, message);
  revalidatePath("/chat/" + id);
  revalidatePath("/");
}

export async function setAgent(id: string, agent: Agent) {
  const user = headers().get("user");
  console.log("setAgentuser", user);
  await kv.set(`${user}:${id}`, agent);
  revalidatePath("/chat/" + id);
  revalidatePath("/");
}

export async function del(id: string) {
  const user = headers().get("user");
  await kv.del(`${user}:${id}`);

  const agents = await kv.lrange<{ name: string; id: string }>(
    `${user}:agents`,
    0,
    -1
  );
  const agentToDelete = agents.find((agent) => agent.id === id);

  if (agentToDelete) {
    await kv.lrem(`${user}:agents`, 0, agentToDelete);
  }

  revalidatePath("/chat/" + id);
  revalidatePath("/");
}
