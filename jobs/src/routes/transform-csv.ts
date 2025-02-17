import { getUserSubscription, nanoid } from "@aleria/db";
import { convertCsvToTable } from "@aleria/jobs/src/convert-csv-to-table";
import "@aleria/jobs/src/jobs";

import { Hono } from "hono";

const transform_csv = new Hono();

transform_csv.post("/", async (c) => {
  const { userId, docId, header, tableName, columns, delimiter } =
    await c.req.json();
  const sub = await getUserSubscription(userId);

  if (sub !== "lite") {
    const jobRun = await convertCsvToTable.invoke({
      userId,
      header,
      tableName,
      docId,
      columns,
      delimiter,
      tableId: nanoid(12),
    });

    return c.json({ result: "ok", data: jobRun });
  }

  return c.json({
    error: "aleria tables are not included in current plan",
  });
});

export default transform_csv;
