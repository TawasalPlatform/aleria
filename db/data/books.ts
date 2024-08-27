import { books, chats, db } from "@aleria/db";
import { eq } from "drizzle-orm";

export async function saveChanges(payload: any, bookId: string) {
  await db
    .update(books)
    .set({ content: JSON.stringify(payload) })
    .where(eq(books.id, bookId));
}

export async function findBook(bookId: string) {
  const [book] = await db.select().from(books).where(eq(books.id, bookId));
  return book;
}

export async function remove(id: string) {
  await db.transaction(async (tx) => {
    await tx.delete(books).where(eq(books.id, id));
    await tx.delete(chats).where(eq(chats.id, id));
  });
}
