import { PostgresJsDatabase, drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

import "dotenv/config";

const connectionString = process.env.DATABASE_URL!;
declare global {
  var dbInstance: PostgresJsDatabase<typeof schema>;
}

let dbInstance: PostgresJsDatabase<typeof schema>;
const client = postgres(connectionString, { prepare: false });

(async () => {
  try {
    await client`CREATE EXTENSION IF NOT EXISTS vector`;
  } catch (e) {
    console.warn("cannot create vector extension", e);
  }
})();

if (process.env.NODE_ENV === "production") {
  dbInstance = drizzle(client, { schema });
} else {
  if (global.dbInstance === undefined) {
    global.dbInstance = drizzle(client, {
      schema,
    });
  }

  dbInstance = global.dbInstance;
}

export default dbInstance;
