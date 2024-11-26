import { clickhouse } from "@aleria/db/clickhouse";
import { disconnect } from "@aleria/db/client";
import { migration } from "clickhouse-migrations";

if (process.env.CLICKHOUSE_URL) {
  const url = new URL(process.env.CLICKHOUSE_URL);

  migration(
    "clickhouse/migrations",
    url.origin,
    url.username,
    url.password,
    url.pathname.replaceAll("/", ""),
  )
    .then(() => {
      console.info("[Clickhouse] migrated succesfully");
    })
    .then(async () => {
      // you can put here any other custom migations that requires runtime
    })
    .then(() => console.log("Thank you, bye"))
    .catch((e) => console.error("[Clickhouse] migration failed!", e))
    .finally(() => clickhouse.close())
    .finally(() => disconnect());
} else {
  console.error(
    "[Clickhouse] url is not defined, skipping migration",
    process.env,
  );
}
