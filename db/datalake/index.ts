import dotenv from "dotenv";
import postgres from "postgres";

dotenv.config({ path: "../.env" });

function getConnectionString() {
  if (
    process.env.DATALAKE_DB_HOST &&
    process.env.DATALAKE_DB_PORT &&
    process.env.DATALAKE_DB_NAME
  ) {
    return `postgresql://${process.env.DATALAKE_DB_USER}:${process.env.DATALAKE_DB_PASS}@${process.env.DATALAKE_DB_HOST}:${process.env.DATALAKE_DB_PORT}/${process.env.DATALAKE_DB_NAME}`;
  }

  throw Error("no datalake envs");
}

export const sql = postgres(getConnectionString(), {
  prepare: false,
});

export const createUser = async (userId: string) => {
  const sanitizedUser = userId.replaceAll("-", "_");
  sql`
      DO
      $$
      BEGIN
          IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = \'${sql.unsafe(sanitizedUser)}\') THEN
              CREATE USER \"${sql.unsafe(sanitizedUser)}\" WITH PASSWORD \'${sql.unsafe(sanitizedUser)}\';
          END IF;
      END
      $$;
      `;
};

export const grantAccess = async (userId: string, schema: string) => {
  const dbUser = userId.replaceAll("-", "_");
  const schemaName = schema.toLowerCase();

  // grant usage on schema
  await sql`GRANT USAGE ON SCHEMA \"${sql.unsafe(schemaName)}\" TO \"${sql.unsafe(dbUser)}\";`;

  // grant all privileges on schema
  await sql`GRANT ALL PRIVILEGES ON SCHEMA \"${sql.unsafe(schemaName)}\" TO \"${sql.unsafe(dbUser)}\";`;

  await sql`GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA \"${sql.unsafe(schemaName)}\" TO \"${sql.unsafe(dbUser)}\";`;
};

export const revokeAccess = async (userId: string, schema: string) => {
  const dbUser = userId.replaceAll("-", "_");
  const schemaName = schema.toLowerCase();

  // Revoke usage on schema
  await sql`REVOKE USAGE ON SCHEMA \"${sql.unsafe(schemaName)}\" FROM \"${sql.unsafe(dbUser)}\";`;

  // Revoke all privileges on schema
  await sql`REVOKE ALL PRIVILEGES ON SCHEMA \"${sql.unsafe(schemaName)}\" FROM \"${sql.unsafe(dbUser)}\";`;

  await sql`REVOKE ALL PRIVILEGES ON ALL TABLES IN SCHEMA \"${sql.unsafe(schemaName)}\" FROM \"${sql.unsafe(dbUser)}\";`;
};

export const createSchema = async (name: string) => {
  return await sql`CREATE SCHEMA IF NOT EXISTS ${sql.unsafe(name)}`;
};

export const createTable = async (
  sanitizedTableName: string,
  formattedColumns: string,
) => {
  return await sql`CREATE TABLE IF NOT EXISTS ${sql.unsafe(sanitizedTableName)} (${sql.unsafe(formattedColumns)})`;
};

export function getPublicConnectionString(
  user: string,
  password: string,
  database: string,
) {
  return `postgresql://${user}:${password}@${process.env.DATALAKE_DB_HOST}:${process.env.DATALAKE_DB_PORT}/${database}`;
}

export default sql;
