"use server";

import { api } from "@/api-client";
import { auth } from "@/auth";

export async function send(formData: FormData) {
  const session = await auth();
  const content = formData.get("content") as string;

  await api.messages[":chatId?"].$post(
    {
      param: { chatId: undefined },
      json: { content, kind: "notes", model: "aleria" },
    },
    { headers: { Authorization: `Bearer ${session?.user?.accessToken}` } },
  );
}
