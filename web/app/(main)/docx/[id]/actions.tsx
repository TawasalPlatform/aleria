"use server";

import { api } from "@/api-client";

export async function updateDoc({
  docId,
  content,
}: {
  docId: string;
  content: string;
}) {
  const res = await api().docs[":docId"].$put({
    param: { docId },
    json: { content },
  });

  return await res.json();
}
