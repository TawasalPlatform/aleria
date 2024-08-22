"use server";

import { createChat, getMe } from "@/app/actions";
import { books, chats, db } from "@aleria/db";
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

export async function saveBookChanges(payload: any, bookId: string) {
  await db
    .update(books)
    .set({ content: JSON.stringify(payload) })
    .where(eq(books.id, bookId));
}

export async function findBook(bookId: string) {
  const [book] = await db.select().from(books).where(eq(books.id, bookId));
  return book;
}

export async function deleteBook(id: string) {
  try {
    await db.transaction(async (tx) => {
      await tx.delete(books).where(eq(books.id, id));
      await tx.delete(chats).where(eq(chats.id, id));
    });

    revalidatePath("/");
  } catch (error) {
    throw error;
  }
  redirect("/feed");
}
