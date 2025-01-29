import { eq } from "drizzle-orm";
import { db, nanoid, subscriptions } from "..";

export async function addSubscription(
  email: string,
  plan: string,
  quantity: number,
) {
  const id = nanoid();

  return await db
    .insert(subscriptions)
    .values({
      id,
      planId: plan as any,
      quantity,
      email,
    })
    .returning();
}

export async function getSubByOwner(email?: string) {
  if (email) {
    const [sub] = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.email, email));
    return sub;
  }
}
