"use server";

import { kv } from "@vercel/kv";
import { revalidatePath } from "next/cache";

export async function create(id: string, formData: FormData) {
  const name = formData.get("names");
  const description = formData.get("descriptions");
  const instructions = formData.get("instructions");
  const file = formData.get("file");

  const values = {
    id,
    name,
    description,
    instructions,
  };

  // короче у тебя есть файл
  // с ним можно делать что угодно тут
  // = загрузить в /ingest
  // and please use async await lol
  console.log(file);

  // await kv.set(values.id, values);
  // await kv.lpush("agents", { id: values.id, name: values.name });

  // revalidatePath("/");
}

export async function get(id: string) {
  return kv.get(id);
}
