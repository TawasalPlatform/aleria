import { PropsWithChildren } from "react";

import { getMe, getWorkspacesList } from "@/app/actions";
import { Header } from "@/components/header";
import { db, userSettings } from "@aleria/db";
import { eq } from "drizzle-orm";
import { getBooksList } from "./books/actions";

export default async function MainLayout({ children }: PropsWithChildren) {
  const user = await getMe();
  const workspaces = await getWorkspacesList();
  const books = await getBooksList();
  const menus = (
    await db.query.userSettings.findFirst({
      where: eq(userSettings.userId, user.id),
    })
  )?.menus || ["workspaces", "dataroom", "calendar", "notes", "books"];

  // const chats = await getChatsWithoutWorkspaces();

  return (
    <div className="bg-background flex min-h-screen flex-col justify-between px-0">
      <Header user={user} workspaces={workspaces} books={books} menus={menus} />
      {children}
    </div>
  );
}
