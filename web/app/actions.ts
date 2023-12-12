"use server";

import { kv } from "@vercel/kv";
import { revalidatePath } from "next/cache";

export async function createAgent(values) {
  await kv.set(values.id, values);
  await kv.lpush("agents", { id: values.id, name: values.name });

  revalidatePath("/");
}

export async function get(id: string) {
  return kv.get(id);
}
