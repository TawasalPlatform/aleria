"use server";

import { Config, Document, Knowledge } from "@/types/common";
import { kv } from "@vercel/kv";
import { revalidatePath } from "next/cache";

export async function create(id: string, formData: FormData, knowledge: Knowledge[]) {
  const name = formData.get("name");
  const description = formData.get("descriptions");
  const instructions = formData.get("instructions");
  // const files = formData.getAll("file") as File[];

  // if (files.length > 0) {
  //   const uploadPromises = files.map(async (file) => {
  //     if (file.size > 0) {
  //       const newFormData = new FormData();
  //       newFormData.append("file", file);

  //       const res = await fetch("https://aleria2.stage.twl.ae/v1/ingest", {
  //         method: "POST",
  //         body: newFormData,
  //         headers: {
  //           Accept: "application/json",
  //         },
  //       });

  //       const { data }: { data: Document[] } = await res.json();
  //       knowledge = knowledge.concat(data.map((doc) => doc.doc_id));
  //     }
  //   });

  //   await Promise.all(uploadPromises);
  // }

  const values = {
    id,
    name,
    description,
    instructions,
    knowledge,
  };

  await kv.set(values.id, values);
  await kv.lpush("agents", { id: values.id, name: values.name });

  console.log("CREATED AGENT", values);

  revalidatePath("/");
}

export async function get(id: string) {
  return kv.get<Config>(id);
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
