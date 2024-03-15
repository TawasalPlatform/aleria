import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const connectionString = process.env.DATABASE_URL!;

// If you decide to use connection pooling via Supabase (described here), and have “Transaction” pool mode enabled,
// then ensure to turn off prepare, as prepared statements are not supported.

// Connect to your database using the Connection Pooler for serverless environments, and the Direct Connection for long-running servers.

// now is serverless with supabase pooler, need to change to direct when we move to selfhosted pgsql

const client = postgres(connectionString, { prepare: false });
const db = drizzle(client);

export default db;