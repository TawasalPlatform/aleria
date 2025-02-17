import {
  and,
  asc,
  eq,
  inArray,
  isNotNull,
  isNull,
  notLike,
  or,
  sql,
} from "drizzle-orm";
import {
  db,
  embeddings,
  messages,
  messagesToEmbeddings,
  type ExtendedMessage,
} from "..";

export const replaceHistory = async (history: ExtendedMessage[]) => {
  const messageIds = history.map(({ id }) => id);
  await db
    .update(messages)
    .set({ archived: true })
    .where(inArray(messages.id, messageIds));
};

export async function getChatMessages(chatId?: string | null) {
  if (chatId) {
    return await db.query.messages.findMany({
      where: and(
        eq(messages.chatId, chatId),
        notLike(messages.role, "%_summarized%"),
        eq(messages.archived, false),
      ),
      orderBy: asc(messages.timestamp),
      with: { user: { columns: { id: true, email: true, name: true } } },
    });
  } else {
    return [];
  }
}

export function getMessageById(id: string) {
  return db.query.messages.findFirst({
    where: eq(messages.id, id),
  });
}

export function upsertMessage(message: typeof messages.$inferInsert) {
  return db
    .insert(messages)
    .values(message)
    .onConflictDoUpdate({
      target: messages.id,
      set: { ...message, streamEndedAt: sql`now()` },
    })
    .returning();
}

export async function getFeed(userId: string) {
  const history = await db.query.messages.findMany({
    where: and(
      eq(messages.userId, userId),
      isNull(messages.chatId),
      isNull(messages.teamId),
      notLike(messages.role, "%_summarized%"),
      eq(messages.archived, false),
    ),
    orderBy: asc(messages.timestamp),
  });

  return history.filter(({ role }) => !role.endsWith("_summarized"));
}

export function getMessagesByIds(ids: string[]) {
  return db.query.messages.findMany({
    where: and(inArray(messages.id, ids), eq(messages.archived, false)),
    orderBy: [asc(messages.timestamp)],
  });
}

export async function getAllMessages() {
  return await db.query.users.findMany({
    with: {
      messages: {
        where: and(
          isNull(messages.chatId),
          notLike(messages.role, "%_summarized%"),
          or(
            notLike(messages.role, "%summary%"),
            eq(messages.role, "meeting_summary"),
          ),
          eq(messages.archived, false),
        ),
        orderBy: asc(messages.timestamp),
      },
    },
    columns: { id: true },
  });
}

export async function getAllSummaries() {
  return await db.query.users.findMany({
    with: {
      messages: {
        where: and(
          isNull(messages.chatId),
          eq(messages.role, "summary"),
          eq(messages.archived, false),
        ),
        orderBy: asc(messages.timestamp),
      },
    },
    columns: { id: true },
  });
}

export async function getMessagesWithSummaries() {
  return await db.query.users.findMany({
    with: {
      messages: {
        where: and(
          isNull(messages.chatId),
          notLike(messages.role, "%_summarized%"),
          eq(messages.archived, false),
        ),
        orderBy: asc(messages.timestamp),
      },
    },
    columns: { id: true },
  });
}

export async function getTeamMessages(teamId: string) {
  return await db.query.messages.findMany({
    where: and(eq(messages.teamId, teamId), eq(messages.archived, false)),
    orderBy: asc(messages.timestamp),
  });
}

//fixme
export async function getEmailsByParams(params: {
  fromDate?: string;
  toDate?: string;
  from?: string;
  to?: string;
  query?: string;
}) {
  try {
    const conditions = [
      eq(messages.archived, false),
      eq(messages.role, "email"),
      isNotNull(messages.content),
      // params.fromDate
      //   ? sql`(${messages.content}::json ->> 'createdAt') >= ${params.fromDate?.toLowerCase()}`
      //   : undefined,
      // params.toDate
      //   ? sql`(${messages.content}::json ->> 'createdAt') <= ${params.toDate?.toLowerCase()}`
      //   : undefined,
      // params.from
      //   ? sql`LOWER(${messages.content}::json ->> 'from') LIKE ${`%${params.from?.toLowerCase()}%`}`
      //   : undefined,
      // params.to
      //   ? sql`LOWER(${messages.content}::json ->> 'to') LIKE ${`%${params.to?.toLowerCase()}%`}`
      //   : undefined,
    ].filter(Boolean);

    // const conditions = [
    //   isNotNull(docs.rawData),
    //   docIds.length > 0 ? inArray(docs.id, docIds) : undefined,
    //   eq(docs.archived, false),
    //   params.fromDate ? gte(docs.createdAt, params.fromDate) : undefined,
    //   params.toDate ? lte(docs.createdAt, params.toDate) : undefined,
    //   params.from
    //     ? sql`LOWER(${docs.rawData}::json->>'from') LIKE ${`%${params.from?.toLowerCase()}%`}`
    //     : undefined,
    //   params.to
    //     ? sql`LOWER(${docs.rawData}::json->>'to') LIKE ${`%${params.to?.toLowerCase()}%`}`
    //     : undefined,
    // ].filter(Boolean);

    // const queryEmbedding =
    //   params.query && (await generateEmbedding(params.query));

    // console.log({ params, queryEmbedding, conditions });

    // if (conditions.length === 0) {
    //   return await db.query.messages.findMany({
    //     where: eq(messages.role, "email"),
    //     orderBy: desc(sql`(${messages.content}::jsonb ->> 'createdAt')::timestamp`),
    //   });
    // }

    // const emails = await db.query.messages.findMany({
    //   where: and(...conditions),
    //   orderBy: queryEmbedding
    //     ? cosineDistance(embeddings.embedding, queryEmbedding.data[0])
    //     : desc(sql`(${messages.content}::jsonb ->> 'createdAt')::timestamp`),
    //   limit: 20,
    // });

    const rawMessages = await db
      .select({
        message: messages,
        // embedding: embeddings.embedding
      })
      .from(messages)
      .innerJoin(
        messagesToEmbeddings,
        eq(messages.id, messagesToEmbeddings.messageId),
      )
      .innerJoin(
        embeddings,
        eq(messagesToEmbeddings.embeddingId, embeddings.id),
      )
      // .orderBy(queryEmbedding
      //   ? cosineDistance(embeddings.embedding, queryEmbedding.data[0])
      //   : desc(messages.timestamp)
      // )
      .limit(10);

    return rawMessages.map(({ message }: any) => {
      const emailContent = message?.content && JSON.parse(message.content);
      return {
        id: message.id,
        emailId: emailContent.id,
        to: emailContent.to,
        from: emailContent.from,
        subject: emailContent.subject,
        snippet: emailContent.snippet,
        createdAt: emailContent.createdAt,
      };
    });
  } catch (err) {
    console.log("error email search:", err);

    throw err;
  }
}
