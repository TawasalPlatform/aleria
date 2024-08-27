"use server";

import { createChat, getMe } from "@/app/actions";
import { books, chats, db, remove, saveChanges } from "@aleria/db";
import { and, desc, eq } from "drizzle-orm";
import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function getBooksList() {
  const user = await getMe();

  return await db.query.books.findMany({
    where: and(eq(chats.userId, user.id)),
    orderBy: [desc(chats.createdAt)],
  });
}

export async function createNewBook(formData: FormData) {
  const title = formData.get("prompt") as string;
  const user = await getMe();
  const id = nanoid(7);

  await createChat(id, title, "books");

  await db.insert(books).values({
    id,
    title: title,
    prompt: title,
    userId: user.id,
  });

  redirect(`/books/sources/${id}`);
}

export async function deleteBook(id: string) {
  try {
    await remove(id);
    revalidatePath("/");
  } catch (error) {
    throw error;
  }
  redirect("/feed");
}

export async function saveBookChanges(payload: any, bookId: string) {
  try {
    await saveChanges(payload, bookId);
  } catch (err) {
    console.log("error saving books changes", { err });
  }
}
