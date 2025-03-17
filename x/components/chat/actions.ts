"use server";

import initApi from "@/api-client";

export async function send(formData: FormData) {
  const api = await initApi();
  const content = formData.get("content") as string;

  await api.messages[":chatId?"].$post({
    param: { chatId: undefined },
    json: { content, kind: "notes", model: "aleria" },
  });
}
