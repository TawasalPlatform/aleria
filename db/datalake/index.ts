import dotenv from "dotenv";
import postgres from "postgres";

dotenv.config({ path: "../.env" });

const connectionString = process.env.DATALAKE_DB_URL!;

const client = postgres(connectionString, {
  prepare: false,
});

const command = async (query: string) => {
  console.debug("querying postgres", query);
  const result = await client.unsafe(`${query}`);
  console.debug("querying postgres result", { query, result });
};

export const createUser = async (user: string, password: string) => {
  const sanitizedUser = user.replaceAll("-", "_");
  await command(`CREATE USER "${sanitizedUser}" WITH PASSWORD '${password}';`);
};

export const createDatabase = async (database: string, owner: string) => {
  await command(
    `CREATE DATABASE "${database}" WITH OWNER "${owner}" ENCODING 'UTF8';`,
  );
};

export const grantAccess = async (database: string, user: string) => {
  // Grant all privileges on the database
  await command(`GRANT ALL PRIVILEGES ON DATABASE "${database}" TO "${user}";`);

  // Grant all privileges on the public schema
  await command(`GRANT ALL PRIVILEGES ON SCHEMA public TO "${user}";`);

  // Grant usage on the public schema
  await command(`GRANT USAGE ON SCHEMA public TO "${user}";`);

  // Grant all privileges on all tables in the public schema
  await command(
    `GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO "${user}";`,
  );

  // Grant all privileges on all sequences in the public schema
  await command(
    `GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO "${user}";`,
  );
};

export function getPrivateConnectionString(publicURL: string) {
  const base = new URL(process.env.DATALAKE_DB_URL!);
  const destination = new URL(publicURL);

  destination.host = base.host;
  destination.port = base.port;
  destination.protocol = base.protocol;

  return destination.toString();
}

export function getPublicConnectionString(
  user: string,
  password: string,
  database: string,
) {
  const connection = new URL(process.env.DATALAKE_PUBLIC_URL!);

  connection.username = user;
  connection.password = password;
  connection.pathname = database;
  connection.port = "6942";

  return connection.toString();
}
