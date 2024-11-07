"use server";

import { getMe } from "@/app/actions";
import { createCalendarEvent, Event } from "@aleria/db";
import { revalidatePath } from "next/cache";

export async function createEvent(event: Event) {
  try {
    const user = await getMe();

    await createCalendarEvent(user.id, event);
    revalidatePath("/calendar");
  } catch (err) {
    console.log(`error creating new event: ${err}`);
  }
}
