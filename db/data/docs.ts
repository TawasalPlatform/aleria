import { and, count, desc, eq, inArray, like, ne, or } from "drizzle-orm";
import { sql } from "drizzle-orm/sql/sql";
import { flatten } from "lodash";
import { nanoid } from "nanoid";
import path from "path";
import { cosineDistance } from "pgvector/drizzle-orm";
import {
  chats,
  db,
  DocKind,
  docs,
  docsToChats,
  updateName,
  userSettings,
  usersToChats,
  type StrippedDoc,
} from "..";

export async function getChatDocs(
  chatId: string | undefined | null,
): Promise<StrippedDoc[]> {
  if (chatId) {
    return await db
      .select({
        id: docs.id,
        name: docs.name,
        kind: docs.kind,
        etag: docs.etag,
        versionId: docs.versionId,
        runId: docs.runId,
        userId: docs.userId,
        size: docs.size,
        parentDocId: docs.parentDocId,
        summary: docs.summary,
        filePath: docs.filePath,
        createdAt: docs.createdAt,
        updatedAt: docs.updatedAt,
        link: docs.link,
      })
      .from(docsToChats)
      .innerJoin(docs, eq(docsToChats.docId, docs.id))
      .where(and(eq(docsToChats.chatId, chatId), eq(docs.archived, false)))
      .orderBy(docs.name, desc(docs.createdAt));
  } else {
    return [];
  }
}

export async function getAllChatDocs(
  chatId: string | undefined | null,
): Promise<StrippedDoc[]> {
  if (chatId) {
    return await db
      .select({
        id: docs.id,
        name: docs.name,
        kind: docs.kind,
        etag: docs.etag,
        versionId: docs.versionId,
        runId: docs.runId,
        size: docs.size,
        userId: docs.userId,
        parentDocId: docs.parentDocId,
        summary: docs.summary,
        filePath: docs.filePath,
        createdAt: docs.createdAt,
        updatedAt: docs.updatedAt,
        link: docs.link,
      })
      .from(docsToChats)
      .innerJoin(
        docs,
        or(
          eq(docsToChats.docId, docs.id),
          and(eq(docsToChats.docId, docs.parentDocId), eq(docs.kind, "chunk")),
        ),
      )
      .where(and(eq(docsToChats.chatId, chatId), eq(docs.archived, false)))
      .orderBy(docs.name, desc(docs.createdAt));
  } else {
    return [];
  }
}

export async function getUserDocs(
  userId: string | undefined,
): Promise<StrippedDoc[]> {
  if (userId) {
    const userDocs = await db
      .select({
        id: docs.id,
        createdAt: docs.createdAt,
        updatedAt: docs.updatedAt,
        name: docs.name,
        kind: docs.kind,
        etag: docs.etag,
        versionId: docs.versionId,
        runId: docs.runId,
        size: docs.size,
        summary: docs.summary,
        filePath: docs.filePath,
        link: docs.link,
        userId: docs.userId,
        parentDocId: docs.parentDocId,
        isPinned: chats.isPinned,
      })
      .from(docs)
      .leftJoin(chats, eq(chats.id, docs.id))
      .where(
        and(
          eq(docs.userId, userId),
          ne(docs.kind, "chunk"),
          eq(docs.archived, false),
        ),
      )
      .orderBy(desc(docs.createdAt));

    const joinedDocs = (
      await db
        .select({ docs })
        .from(usersToChats)
        .innerJoin(docs, eq(docs.id, usersToChats.chatId))
        .where(eq(usersToChats.userId, userId))
    ).map(({ docs }) => docs);

    if (joinedDocs.length > 0) {
      const allSharedDocs = await Promise.all(
        joinedDocs.map(async ({ id }) => {
          return getAppDocs(id);
        }),
      );
      return [...userDocs, ...(flatten(allSharedDocs) || [])];
    }

    return [...userDocs];
  } else {
    return [];
  }
}

export async function getDocById(docId: string) {
  return await db.query.docs.findFirst({
    where: and(eq(docs.id, docId), eq(docs.archived, false)),
  });
}

export async function getChunksByName(
  docName: string,
  userId: string,
  chatId?: string,
) {
  if (chatId) {
    const chat = await db.query.chats.findFirst({
      where: eq(chats.id, chatId),
    });

    if (chat && chat.kind === "dataroom") {
      const folderDocs = await getAppDocs(chatId);
      const [doc] = folderDocs.filter((doc) =>
        doc.name!.toLowerCase().includes(docName.toLowerCase()),
      );

      if (!doc?.id) {
        throw Error("cant find doc by this filename");
      }

      const chunks = (
        await db
          .select({ id: docs.id })
          .from(docs)
          .where(eq(docs.parentDocId, doc?.id))
      ).map((doc) => doc?.id);

      return chunks;
    }

    if (chat && chat.kind !== "dataroom") {
      const chatDocs = await getChatDocs(chatId);
      const [doc] = chatDocs.filter((doc) => doc.name === docName);

      if (!doc?.id) {
        throw Error("cant find doc by this filename");
      }

      const chunks = (
        await db
          .select({ id: docs.id })
          .from(docs)
          .where(eq(docs.parentDocId, doc?.id))
      ).map((doc) => doc?.id);

      return chunks;
    } else return [];
  }

  const [doc] = await db
    .select()
    .from(docs)
    .where(and(eq(docs.userId, userId), eq(docs.name, docName)));
  if (doc) {
    const chunks = (
      await db
        .select({ id: docs.id })
        .from(docs)
        .where(eq(docs.parentDocId, doc?.id))
    ).map((doc) => doc?.id);

    return chunks;
  } else return [];
}

export async function getAppDocs(appId: string): Promise<StrippedDoc[]> {
  const parentDoc = await db.query.docs.findFirst({
    where: and(eq(docs.id, appId), eq(docs.archived, false)),
  });

  if (parentDoc?.userId) {
    return await db.query.docs.findMany({
      where: and(
        eq(docs.userId, parentDoc.userId),
        ne(docs.kind, "chunk"),
        eq(docs.archived, false),
        or(
          like(docs.filePath, `${parentDoc?.filePath}/%`),
          eq(docs.id, parentDoc.id),
        ),
      ),
      orderBy: desc(docs.createdAt),
      columns: {
        embedding: false,
      },
    });
  } else return [];
}

export async function getUserDocList(userId: string): Promise<StrippedDoc[]> {
  return await db.query.docs.findMany({
    where: and(
      eq(docs.userId, userId),
      ne(docs.kind, "folder"),
      ne(docs.kind, "chunk"),
      ne(docs.kind, "sqlconnection"),
      ne(docs.kind, "sqltable"),
      eq(docs.archived, false),
    ),
    orderBy: desc(docs.createdAt),
    columns: {
      id: true,
      name: true,
      kind: true,
      etag: true,
      size: true,
      versionId: true,
      summary: true,
      runId: true,
      userId: true,
      parentDocId: true,
      createdAt: true,
      updatedAt: true,
      link: true,
      filePath: true,
    },
  });
}

export async function getAppDocIds(appId: string) {
  const parentDoc = await db.query.docs.findFirst({
    where: and(eq(docs.id, appId), eq(docs.archived, false)),
  });

  if (parentDoc?.userId) {
    return await db.query.docs.findMany({
      where: and(
        eq(docs.userId, parentDoc.userId),
        ne(docs.kind, "folder"),
        eq(docs.archived, false),
        or(
          like(docs.filePath, `${parentDoc?.filePath}/%`),
          eq(docs.id, parentDoc.id),
        ),
      ),
      orderBy: desc(docs.createdAt),
      columns: {
        id: true,
        filePath: true,
      },
    });
  } else return [];
}

export async function setDocActive(
  { chatId, docId }: { chatId: string; docId: string },
  active: boolean,
) {
  if (active) {
    await db
      .insert(docsToChats)
      .values({ docId, chatId })
      .onConflictDoNothing();
  } else {
    await db
      .delete(docsToChats)
      .where(and(eq(docsToChats.docId, docId), eq(docsToChats.chatId, chatId)));
  }
}

export async function deleteDoc(docId: string) {
  const deleteNested = async (nestedIds: string[]) => {
    const nested = await db.query.docs.findMany({
      where: inArray(docs.parentDocId, nestedIds),
    });
    if (nested.length > 0) {
      const nestedIds = nested.map((child) => child.id);

      await deleteNested(nestedIds);
      await db.transaction(async (tx) => {
        await tx
          .delete(docsToChats)
          .where(inArray(docsToChats.docId, nestedIds));
        await tx
          .update(docs)
          .set({ archived: true })
          .where(inArray(docs.id, nestedIds));
      });
    }
  };

  const nested = await db.query.docs.findMany({
    where: eq(docs.parentDocId, docId),
  });

  if (nested.length > 0) {
    const nestedIds = nested.map((child) => child.id);
    await deleteNested(nestedIds);
    await db.delete(docsToChats).where(inArray(docsToChats.docId, nestedIds));
    await db
      .update(docs)
      .set({ archived: true })
      .where(inArray(docs.id, nestedIds));
  }
  const [target] = await db.select().from(docs).where(eq(docs.id, docId));

  await db.delete(docsToChats).where(eq(docsToChats.docId, docId));
  await db.update(docs).set({ archived: true }).where(eq(docs.id, docId));
  await updateUserStorage(target.userId, target.size);
}

export async function renameDoc(docId: string, name: string, newPath: string) {
  const originalDoc = await db.query.docs.findFirst({
    where: eq(docs.id, docId),
  });

  if (originalDoc && originalDoc?.name && originalDoc?.kind === "file") {
    const ext = path.parse(originalDoc.name).ext.toLowerCase();
    const [updatedDoc] = await db
      .update(docs)
      .set({ name: `${name}${ext}`, filePath: newPath })
      .where(eq(docs.id, docId))
      .returning();

    const renameNested = async (nestedIds: string[]) => {
      const nested = await db.query.docs.findMany({
        where: inArray(docs.parentDocId, nestedIds),
      });
      if (nested.length > 0) {
        const nestedIds = nested.map((child) => child.id);

        await renameNested(nestedIds);
        await db
          .update(docs)
          .set({
            filePath: newPath,
            name: sql`CONCAT(substring(${docs.name}::text from 1 for position(' of ' in ${docs.name}::text) + 3), ${name}::text, substring(${docs.name}::text from position('.' in ${docs.name}::text)))`,
          })
          .where(inArray(docs.id, nestedIds));
      }
    };

    const nested = await db.query.docs.findMany({
      where: eq(docs.parentDocId, docId),
    });

    if (nested.length > 0) {
      const nestedIds = nested.map((child) => child.id);
      await renameNested(nestedIds);
      await db
        .update(docs)
        .set({
          filePath: newPath,
          name: sql`CONCAT(substring(${docs.name}::text from 1 for position(' of ' in ${docs.name}::text) + 3), ${name}::text, substring(${docs.name}::text from position('.' in ${docs.name}::text)))`,
        })
        .where(inArray(docs.id, nestedIds));
    }
    return updatedDoc;
  }

  if (originalDoc && originalDoc?.name && originalDoc?.kind !== "file") {
    const [updatedDoc] = await db
      .update(docs)
      .set({ name: name, filePath: newPath })
      .where(eq(docs.id, docId))
      .returning();
    return updatedDoc;
  }
}

function generateUniqueFolderName(name: string, folderNames: any[]) {
  let newName = name;
  let counter = 1;

  // Check if the folder name already exists
  while (folderNames.includes(newName)) {
    // Append the counter to the folder name
    newName = `${name} (${counter})`;
    counter++;
  }

  return newName;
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

      const folderName = folderNames.includes(name)
        ? generateUniqueFolderName(name, folderNames)
        : name;

      if (parentDoc?.name) {
        const splittedPath = parentDoc?.filePath.split("/");
        const newPath = `${splittedPath.slice(0, -1).join("/")}/${folderName}`;

        const updatedDoc = await renameDoc(docId, folderName, newPath);

        await Promise.all(
          childs?.map(async ({ id }) => {
            await moveDoc(id, newPath);
          }),
        );

        if (docKind === "folder") {
          await updateName(docId, name);
        }
        return updatedDoc;
      }
    }
  } catch (err) {
    console.log("error saving new folder name: ", { err });
  }
}

export async function moveDoc(docId: string, path: string) {
  const moveNested = async (nestedIds: string[]) => {
    const nested = await db.query.docs.findMany({
      where: inArray(docs.parentDocId, nestedIds),
    });
    if (nested.length > 0) {
      const nestedIds = nested.map((child) => child.id);

      await moveNested(nestedIds);
      await db
        .update(docs)
        .set({
          filePath: sql`CONCAT(${path}::text, '/', ${docs.name}::text)`,
        })
        .where(inArray(docs.id, nestedIds));
    }
  };

  const nested = await db.query.docs.findMany({
    where: and(eq(docs.parentDocId, docId), ne(docs.kind, "sqltable")),
  });

  if (nested.length > 0) {
    const nestedIds = nested.map((child) => child.id);
    await moveNested(nestedIds);
    await db
      .update(docs)
      .set({
        filePath: sql`CONCAT(${path}::text, '/', ${docs.name}::text)`,
      })
      .where(inArray(docs.id, nestedIds));
  }

  await db
    .update(docs)
    .set({
      filePath: sql`CONCAT(${path}::text, '/', ${docs.name}::text)`,
    })
    .where(eq(docs.id, docId));
}

export async function createNewFolder(userId: string, path?: string | null) {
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

    await db.insert(chats).values({
      id: id,
      name: folderName,
      kind: "dataroom",
      userId,
    });

    const [newFolder] = await db
      .insert(docs)
      .values({
        id,
        name: folderName,
        kind: "folder",
        filePath: folderPath,
        userId,
      })
      .returning();

    return newFolder;
  } catch (err) {
    console.error("error creating new folder: ", { err });
  }
}

export async function moveFolder(docId: string, path: string, userId: string) {
  const allDocs = await db.query.docs.findMany({
    where: and(eq(docs.userId, userId), ne(docs.kind, "chunk")),
    orderBy: desc(docs.createdAt),
    columns: {
      id: true,
      name: true,
      kind: true,
      parentDocId: true,
      filePath: true,
    },
  });

  async function moveChilds(parentDoc: any, targetPath: string) {
    const childs = allDocs.filter(
      (doc) => doc?.filePath === `${parentDoc?.filePath}/${doc.name}`,
    );

    await Promise.all(
      childs.map(async (child) => {
        if (child.kind === "folder") {
          await moveChilds(child, `${targetPath}/${child.name}`);
        }
        await moveDoc(child.id, targetPath);
      }),
    );

    await moveDoc(parentDoc.id, targetPath);
  }

  const parentDoc = await db.query.docs.findFirst({
    where: eq(docs.id, docId),
  });

  if (parentDoc) {
    await moveChilds(parentDoc, `${path}/${parentDoc.name}`);
    await moveDoc(parentDoc.id, path);
  }
}

export async function clearActiveDocs(chatId: string) {
  await db.delete(docsToChats).where(eq(docsToChats.chatId, chatId));
}

export function findDoc(nodeId: string) {
  return db.query.docs.findFirst({
    where: and(eq(docs.id, nodeId), eq(docs.archived, false)),
  });
}

export async function getDocsByVector(
  embedding: number[],
  allDocIDs: string[] | undefined,
) {
  try {
    return await db
      .select({
        name: docs.name,
        rawData: docs.rawData,
        path: docs.filePath,
      })
      .from(docs)
      .orderBy(embedding ? cosineDistance(docs.embedding, embedding) : docs.id)
      .where(and(inArray(docs.id, allDocIDs!), eq(docs.archived, false)))
      .limit(5);
  } catch (err) {
    console.log(`error embedding search:`, err);
  }
}

export async function getDocsByVectorWithoutMetadata(
  embedding: number[],
  allDocIDs: string[] | undefined,
) {
  try {
    return await db
      .select({
        rawData: docs.rawData,
      })
      .from(docs)
      .orderBy(embedding ? cosineDistance(docs.embedding, embedding) : docs.id)
      .where(and(inArray(docs.id, allDocIDs!), eq(docs.archived, false)))
      .limit(5);
  } catch (err) {
    console.log("error embedding search:", err);
  }
}

export async function addChatDocs(chatId: string, docId: string) {
  try {
    await db.insert(docsToChats).values({
      chatId,
      docId,
    });
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function getFolderDocs(folderName: string | null, userId: string) {
  try {
    if (folderName) {
      const documents = await db.query.docs.findMany({
        where: and(eq(docs.userId, userId), eq(docs.archived, false)),
      });
      return documents.map((doc) => {
        if (doc?.name && doc?.filePath.startsWith(`${folderName}/`)) {
          return doc.link;
        }
      });
    }
  } catch (err) {
    console.log("error getting folder docs: ", { err });
  }
}

export async function setFolderActive(
  chatId: string,
  active: boolean,
  folderId: string,
) {
  try {
    const folder = await db.query.docs.findFirst({
      where: and(eq(docs.id, folderId), eq(docs.archived, false)),
    });

    const folderChilds = await db.query.docs.findMany({
      where: and(
        like(docs.filePath, `${folder?.filePath}/%`),
        ne(docs.kind, "chunk"),
        eq(docs.archived, false),
      ),
      orderBy: desc(docs.createdAt),
      columns: {
        id: true,
        name: true,
        kind: true,
        parentDocId: true,
        filePath: true,
      },
    });

    if (folder) {
      const setChildsActive = async (parentDoc: any) => {
        const childs = folderChilds.filter(
          (doc) => doc?.filePath === `${parentDoc?.filePath}/${doc.name}`,
        );
        await Promise.all(
          childs.map(async (child) => {
            if (child.kind === "folder" || child.kind === "sqlconnection") {
              await setChildsActive(child);
            }
            await setDocActive({ chatId, docId: child.id }, active);
          }),
        );

        await setDocActive({ chatId, docId: parentDoc.id }, active);
      };

      await setChildsActive(folder);
      await setDocActive({ chatId, docId: folder.id }, active);
    }
  } catch (err) {
    console.log("error setting folder active: ", { err });
  }
}

export async function ingestUrls(
  urls: string[],
  userId: string,
  path?: string,
) {
  const ingestedUrls = await Promise.all(
    urls.map(async (url) => {
      const [ingested] = await db
        .insert(docs)
        .values({
          filePath: path ? `${path}/${url}` : `${userId}/${url}}`,
          kind: "url",
          name: url,
          userId,
        })
        .returning();
      return ingested;
    }),
  );
  return ingestedUrls;
}

export async function getTableByConnection(docId: string) {
  return await db
    .select()
    .from(docs)
    .where(and(eq(docs.parentDocId, docId), eq(docs.kind, "sqltable")));
}

export async function updateUserStorage(
  userId?: string | null,
  size?: number | null,
) {
  if (userId && size) {
    await db
      .update(userSettings)
      .set({
        storageUsed: sql`${userSettings.storageUsed} - ${size}`,
      })
      .where(eq(userSettings.userId, userId));
  }
}
