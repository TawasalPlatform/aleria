import { db, logs } from "@aleria/db";
import { client } from "@aleria/db/clickhouse";
import { desc } from "drizzle-orm";

export async function migrateLogs() {
  if (await isTableEmpty("logs")) {
    console.log("logs is empty, starting migration");

    const drizzleLogs = await db
      .select()
      .from(logs)
      .orderBy(desc(logs.timestamp));

    const total = drizzleLogs.length;

    console.log(`Found ${total} logs`);

    let count = 0;
    await Promise.all(
      drizzleLogs.map((log) =>
        client
          .insert({
            table: "logs",
            values: {
              ...log,
              timestamp: Math.floor(new Date(log.timestamp).getTime() / 1000),
            },
            format: "JSON",
          })
          .then(() => {
            count++;
            console.log(`Migrated log item ${count}/${total}`);
          })
          .catch((e) => {
            console.error(`Cannot migrate item ${log.id}}`, { e });
          }),
      ),
    );

    console.log(`Migrated ${count}/${total} entries`);
  } else {
    console.log("Logs are not empty, cannot migrate data");
  }
}

async function isTableEmpty(tableName: string): Promise<boolean> {
  try {
    const query = `SELECT COUNT(*) AS row_count FROM ${tableName}`;
    const result = await client.query({ query });

    const rowCount = Number(
      (await result.json<{ row_count: number }>()).data[0].row_count,
    );
    return rowCount === 0;
  } catch (error) {
    throw error;
  }
}
