import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

const connectionString = process.env.DB_URL!;
declare global {
  var dbInstance: PostgresJsDatabase<typeof schema>;
}

let dbInstance: PostgresJsDatabase<typeof schema>;
const client = postgres(connectionString, {
  prepare: false,
});

(async () => {
  try {
    await client`
    DO $$ BEGIN
      IF NOT EXISTS (SELECT FROM pg_extension WHERE extname = 'vector') THEN
        CREATE EXTENSION IF NOT EXISTS "vector";
      END IF;
    END $$;`;
  } catch (e) {
    console.error("cannot create vector extension", e);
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

export const disconnect = () => client.end();

export default dbInstance;
