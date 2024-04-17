import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

import "dotenv/config";

const connectionString = process.env.DATABASE_URL;

console.log(`Migrating database at ${connectionString}`);

const client = postgres(connectionString, { prepare: false });
await client`CREATE EXTENSION IF NOT EXISTS vector`;
const db = drizzle(client);

await migrate(db, { migrationsFolder: "../drizzle/src/migrations" });
await client.end({ timeout: 1 });
console.log("Database migrated successfully!");
