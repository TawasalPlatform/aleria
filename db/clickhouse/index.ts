import { createClient } from "@clickhouse/client";

export const clickhouse = createClient({
  url: process.env.CLICKHOUSE_URL,
});

export const client = clickhouse;

const command = async (query: string) => {
  console.debug("querying clickhouse", query);
  const result = await clickhouse.command({ query });
  console.debug("querying clickhouse result", { query, result });
};

export const createUser = (user: string, password: string) =>
  command(
    `CREATE USER IF NOT EXISTS '${user.replaceAll("-", "_")}' IDENTIFIED WITH plaintext_password BY '${password}';`,
  );

export const createDatabase = (database: string) =>
  command(`CREATE DATABASE ${database}`);

export const grantAccess = (database: string, user: String) =>
  command(`GRANT ALL ON ${database}.* TO '${user}';`);

export * from "./connections";
