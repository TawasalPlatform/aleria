import { Hono } from "hono";

import dotenv from "dotenv";
dotenv.config({ path: "../.env" });

console.log("ENV", process.env.DB_URL);

import { logger } from "@aleria/actions/src/utils/logger";
import { serve } from "@hono/node-server";
import * as fs from "fs";
import { cors } from "hono/cors";

import { Data } from "hono/dist/types/context";
import actions, { Action } from "./src";

const app = new Hono();

app.use(
  "*",
  cors({
    origin: "http://localhost:3000",
    credentials: true,
  }),
);

app.get("/", (c) => {
  return c.text("actions ok");
});

app.notFound((c) => {
  return c.text("not found", 404);
});

app.onError((err, c) => {
  logger.error("global error", err);

  return c.text("internal error", 500);
});

app.get("/tmp/:filename", async (c) => {
  const fileName = c.req.param("filename");
  const filePath = `/tmp/${fileName}`;

  try {
    await fs.promises.access(filePath);
  } catch (err: any) {
    if (err.code === "ENOENT") {
      return c.notFound();
    }
    return c.text("Internal error");
  }

  const fileStream = fs.createReadStream(filePath);
  let downloaded = false;

  c.header("Content-Type", "application/zip");
  c.header("Content-Disposition", `attachment; filename="${fileName}"`);

  fileStream.on("end", async () => {
    downloaded = true;
    await fs.promises.unlink(filePath);
  });

  return c.body(fileStream as unknown as Data);
});

app.post("/:action", async (c) => {
  const params = await c.req.json();
  const { action } = c.req.param();

  if (action in actions) {
    try {
      const result = await actions[action as Action].run(params);

      logger.debug(`get /${action} result: `, { result });

      return c.json({ result: "ok", data: result });
    } catch (err) {
      logger.error(`error performing ${action} request: `, { err });

      return c.json({ error: `error performing ${action} request`, err });
    }
  } else {
    logger.error(`action ${action} does not exist`);

    return c.json({ message: `action ${action} doesn't exist` }, 400);
  }
});

serve(
  {
    port: 4446,
    fetch: app.fetch,
  },
  (info) => {
    logger.info("started", { info });
    logger.info("actions", { actions });
  },
);
