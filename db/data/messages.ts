import {
  type GroupedHistories,
  type GroupedMessages,
} from "@aleria/web/types/common";
import { and, asc, eq, inArray, isNull, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { db, messages, type Message, type MessageType } from "..";

export const replaceHistory = async (
  agentId: string | null,
  history: Message[],
  userId: string,
) => {
  if (agentId) {
    await db.delete(messages).where(eq(messages.agentId, agentId));
  } else {
    await db
      .delete(messages)
      .where(and(eq(messages.userId, userId), isNull(messages.agentId)));
  }

  for (const message of history) {
    const { role, content, userId } = message;

    await db.insert(messages).values({
      id: nanoid(),
      agentId,
      userId,
      role,
      content,
    });
  }
};

export function get(agentId: string | null): GroupedMessages {
  if (agentId) {
    const subquery = sql`(
    SELECT
      CASE
        WHEN cast(${messages.timestamp} as date) = current_date THEN 'Today'
      ELSE to_char(${messages.timestamp}, 'FMDay, FMDD FMMonth')
        END AS date,
      id, agent_id AS "agentId", role, content, timestamp, user_id AS "userId",
      cast(${messages.timestamp} as date) AS raw_date
    FROM messages
    WHERE
      agent_id = ${agentId}
    ORDER BY timestamp ASC
  ) AS t`;

    const query = sql`
    SELECT
      date,
      json_agg(t.*) AS messages
    FROM ${subquery}
    GROUP BY date, raw_date
    ORDER BY raw_date ASC`;

    return db.execute(query) as unknown as GroupedMessages;
  } else {
    return [];
  }
}

export function add(message: MessageType) {
  return db.insert(messages).values(message).returning({ id: messages.id });
}

export function update(id: MessageType["id"], message: MessageType) {
  return db
    .update(messages)
    .set(message)
    .where(eq(messages.id, id))
    .returning({ id: messages.id });
}

export function getFeed(userId: string | undefined): GroupedMessages {
  if (userId) {
    const subquery = sql`(
    SELECT
      CASE
        WHEN cast(${messages.timestamp} as date) = current_date THEN 'Today'
      ELSE to_char(${messages.timestamp}, 'FMDay, FMDD FMMonth')
        END AS date,
        id, agent_id AS "agentId", role, content, timestamp, user_id AS "userId",
        cast(${messages.timestamp} as date) AS raw_date
    FROM messages
    WHERE
      user_id = ${userId}
      AND agent_id IS NULL
      AND role NOT LIKE '%_summarized%'
    ORDER BY timestamp ASC
  ) AS t`;

    const query = sql`
    SELECT
      date,
      json_agg(t.*) AS messages
    FROM ${subquery}
    GROUP BY date, raw_date
    ORDER BY raw_date ASC
    `;

    return db.execute(query) as unknown as GroupedMessages;
  } else {
    return [];
  }
}

export function getFeedByIds(userId: string | undefined, ids: string[]) {
  if (userId) {
    return db.query.messages.findMany({
      where: and(
        eq(messages.userId, userId),
        isNull(messages.agentId),
        inArray(messages.id, ids),
      ),
      orderBy: [asc(messages.timestamp)],
    });
  }
}

export function getAllMessages(): GroupedHistories {
  const subquery = sql`(
        SELECT
      id, agent_id AS "agentId", role, content, timestamp, user_id AS "userId"
      FROM messages
      WHERE
      agent_id IS NULL
      AND role NOT LIKE '%_summarized%'
      AND role NOT LIKE '%summary%'
      ORDER BY timestamp ASC
    ) AS t`;

  const query = sql`
      SELECT
      "userId",
        json_agg(t.*) AS messages
      FROM ${subquery}
      GROUP BY "userId"
      ORDER BY "userId" ASC
      `;

  return db.execute(query) as unknown as GroupedHistories;
}
