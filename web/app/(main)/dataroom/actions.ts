"use server";

import "server-only";

import { revalidateDataroomApp } from "@/app/(main)/notes/actions";
import { getMe } from "@/app/actions";
import { getPresignedUrl } from "@/app/minio";
import { revalidateDataroom } from "@/lib/chat/revalidate";
import * as queries from "@aleria/db";
import {
  chats,
  db,
  deleteDoc,
  DocKind,
  docs,
  moveDoc,
  renameDoc,
  updateName,
} from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { deleteObjectByName, getObjectByName } from "@aleria/upload/src/minio";
import { and, count, desc, eq, like, ne } from "drizzle-orm";
import { nanoid } from "nanoid";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function ingestUrls(formData: FormData) {
  const urls = formData.getAll("urls") as string[];
  const workspaceId = formData.get("workspaceId") as string;
  const defaultPath = formData.get("defaultPath") as string;
  const chatId = formData.get("chatId") as string;

  const user = await getMe();

  for (const url of urls) {
    if (chatId) {
      const path = defaultPath ? `${defaultPath}/${url}` : `${user.id}/${url}}`;

      await db
        .insert(docs)
        .values({
          filePath: path,
          kind: "url",
          name: url,
          userId: user.id,
        })
        .returning({ id: docs.id, name: docs.name, userId: docs.userId });
    } else {
      await db
        .insert(docs)
        .values({
          filePath: `${user.id}/${url}`,
          kind: "url",
          name: url,
          userId: user.id,
        })
        .returning({ id: docs.id, name: docs.name, userId: docs.userId });
    }
  }

  formData.set("url", "");

  revalidatePath(`/workspaces/sources/${workspaceId}`);
}

// todo: move everything to ws
export async function setDocActive(
  { chatId, docId }: { chatId: string; docId: string },
  active: boolean,
) {
  queries.setDocActive({ chatId, docId }, active);

  revalidatePath(`/notes/${chatId}/dataroom`);
}

export async function setFolderActive({
  chatId,
  folderId,
  active,
}: {
  chatId: string;
  active: boolean;
  folderId: string;
  userId?: string;
}) {
  await queries.setFolderActive(chatId, active, folderId);

  revalidatePath(`/workspaces/sources/${chatId}`);
}

export async function clearActiveDocs(chatId: string) {
  queries.clearActiveDocs(chatId);

  revalidatePath(`/notes/${chatId}/dataroom`);
}

export async function updateChatDocs(chatId: string, docId: string) {
  await queries.addChatDocs(chatId, docId);

  revalidatePath(`/notes/${chatId}/dataroom`);
}

export async function getFileContent(userId: string, fileName: string) {
  return await getObjectByName({
    bucket: "docs",
    objectName: `${userId}/${fileName}`,
  });
}

export async function createNewFolder(
  userId: string,
  chatId: string | undefined,
  path?: string | null,
) {
  try {
    const id = nanoid(7);

    const [foldersCount] = await db
      .select({ count: count() })
      .from(docs)
      .where(
        and(
          eq(docs.userId, userId),
          eq(docs.kind, "folder"),
          like(docs.name, "new folder%"),
        ),
      );

    const folderName =
      foldersCount?.count === 0
        ? "new folder"
        : `new folder ${foldersCount?.count}`;

    const folderPath = path
      ? `${path}/${folderName}`
      : `${userId}/${folderName}`;

    await db.insert(docs).values({
      id,
      name: folderName,
      kind: "folder",
      filePath: folderPath,
      userId,
    });

    await db.insert(chats).values({
      id: id,
      name: folderName,
      kind: "dataroom",
      userId,
    });

    if (chatId) {
      await revalidateDataroomApp(chatId);
    }
    await revalidateDataroom();
  } catch (err) {
    console.error("error creating new folder: ", { err });
  }
}

export async function editDocumentName(
  name: string,
  docId: string,
  userId: string | undefined,
  docKind: DocKind | null,
) {
  try {
    if (userId) {
      const parentDoc = await db.query.docs.findFirst({
        where: eq(docs.id, docId),
      });

      const allDocs = await db.query.docs.findMany({
        where: and(eq(docs.userId, userId), ne(docs.kind, "chunk")),
        orderBy: desc(docs.createdAt),
        columns: {
          id: true,
          name: true,
          kind: true,
          etag: true,
          versionId: true,
          runId: true,
          userId: true,
          parentDocId: true,
          summary: true,
          filePath: true,
          createdAt: true,
          updatedAt: true,
        },
      });
      const folderNames = allDocs.map(
        ({ name, kind }) => kind === "folder" && name,
      );

      const childs = allDocs.filter((doc) =>
        doc?.filePath.startsWith(`${parentDoc?.filePath}/`),
      );

      if (folderNames.includes(name)) {
        return { err: "Folder already exists" };
      }

      if (parentDoc?.name) {
        const splittedPath = parentDoc?.filePath.split("/");
        const newPath = `${splittedPath.slice(0, -1).join("/")}/${name}`;

        await renameDoc(docId, name, newPath);

        await Promise.all(
          childs?.map(async ({ id }) => {
            await moveDoc(id, newPath);
          }),
        );

        if (docKind === "folder") {
          await updateName(docId, name);
        }

        await revalidateDataroom();
      }
    }
  } catch (err) {
    console.log("error saving new folder name: ", { err });
  }
}

export async function disableDownloadLink(
  userId: string,
  url: string | undefined,
  messageId: string,
) {
  try {
    if (url) {
      await sendEvent({
        event: "file_download",
        payload: {
          userId,
          url,
          messageId,
        },
      });
    }
  } catch (err) {
    console.log("error disabling download link: ", { err });
  }
}

export async function moveDocument(
  docId: string,
  filePath: string,
  chatId: string | undefined,
) {
  try {
    await moveDoc(docId, filePath);
    if (chatId) {
      await revalidateDataroomApp(chatId);
    }
    revalidateDataroom();
  } catch (err) {
    console.log("error moving document", { err });
  }
}

export async function moveDirectory(
  docId: string,
  filePath: string,
  chatId: string | undefined,
  userId: string | undefined,
) {
  try {
    if (userId) {
      await queries.moveFolder(docId, filePath, userId);
    }
    if (chatId) {
      await revalidateDataroomApp(chatId);
    }
    revalidateDataroom();
  } catch (err) {
    console.log("error moving document", { err });
  }
}

export async function deleteDocument(
  docId: string,
  chatId: string | undefined,
  userId: string | undefined,
) {
  try {
    if (userId) {
      const parentDoc = await db.query.docs.findFirst({
        where: eq(docs.id, docId),
      });

      const allDocs = await db.query.docs.findMany({
        where: and(eq(docs.userId, userId), ne(docs.kind, "chunk")),
        orderBy: desc(docs.createdAt),
        columns: {
          id: true,
          name: true,
          kind: true,
          etag: true,
          versionId: true,
          runId: true,
          userId: true,
          parentDocId: true,
          summary: true,
          filePath: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      const childs = allDocs.filter((doc) =>
        doc?.filePath.startsWith(`${parentDoc?.filePath}/`),
      );

      await deleteDoc(docId);

      if (parentDoc?.link) {
        await deleteObjectByName("docs", parentDoc.link);
      }

      await Promise.all(
        childs?.map(async ({ id }) => {
          await deleteDoc(id);
        }),
      );

      if (chatId) {
        await revalidateDataroomApp(chatId);
      }
      revalidateDataroom();
    }
  } catch (err) {
    console.log("error deleting document", { err });
  }
}

export async function createDatabase(
  userId: string,
  path?: string,
  chatId?: string,
) {
  try {
    await sendEvent(
      {
        event: "dataroom_create_database",
        payload: { userId, defaultPath: path, chatId },
        chatId,
      },
      "user",
    );
  } catch (err) {
    console.log("error creating database");
  }
}

export async function syncDatabase(docId: string, userId: string) {
  try {
    await sendEvent(
      {
        event: "dataroom_sync_database",
        payload: { id: docId, userId },
        userId,
      },
      "user",
    );
  } catch (err) {
    console.log("error refreshing database");
  }
}

export async function downloadFile(filePath: string | null) {
  if (filePath) {
    const url = await getPresignedUrl({ bucket: "docs", filePath });
    console.log({ url });
    redirect(url);
  }
}
