import {
  createNewFolder,
  db,
  deleteDoc,
  docs as docsSchema,
  editDocumentName,
  getAppDocs,
  getDocById,
  getUserDocs,
  ingestUrls,
  moveDoc,
  moveFolder,
  setDocActive,
  setFolderActive,
} from "@aleria/db";
import { onDataroomSyncDatabase } from "@aleria/ws/src/dataroom/database";
import { apiLogger } from "@aleria/ws/src/logger";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import * as Minio from "minio";
import { z } from "zod";

export const minio = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT_URL ?? "localhost",
  port: parseInt(process.env.MINIO_ENDPOINT_PORT!) || 9000,
  useSSL: process.env.NODE_ENV === "development" ? false : false,
  accessKey: process.env.MINIO_ACCESS_KEY!,
  secretKey: process.env.MINIO_SECRET_KEY!,
});

const logger = apiLogger();

export const docs = new Hono()

  .put(
    "/:docId",
    zValidator(
      "json",
      z.object({
        content: z.string(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { docId } = c.req.param();
      const { content } = c.req.valid("json");

      const [doc] = await db
        .update(docsSchema)
        .set({ rawData: content })
        .where(eq(docsSchema.id, docId))
        .returning();

      console.log({ doc });

      return c.json({ message: `doc ${doc?.name} contents is updated` }, 200);
    },
  )

  .get("/", async (c) => {
    const user = c.var.user;
    const docs = await getUserDocs(user.id);
    logger.debug("get dataroom docs", { user });

    return c.json({ status: "ok", docs }, 200);
  })

  .delete("/:docId", async (c) => {
    const { docId } = c.req.param();

    await deleteDoc(docId);

    return c.json({ status: "ok" }, 200);
  })

  .post(
    "/",
    zValidator(
      "json",
      z.object({
        path: z.string().optional(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { path } = c.req.valid("json");

      logger.debug("dataroom create folder ", { path });
      const newFolder = await createNewFolder(user.id, path);

      return c.json({ newFolder, status: "ok" }, 201);
    },
  )

  .post(
    "/urls",
    zValidator(
      "json",
      z.object({
        urls: z.string().array(),
        path: z.string().optional(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { urls, path } = c.req.valid("json");

      logger.debug("dataroom ingest urls ", { urls, path });
      const ingestedUrls = await ingestUrls(urls, user.id, path);

      return c.json({ status: "ok", ingestedUrls }, 200);
    },
  )

  .put(
    "/rename",
    zValidator(
      "json",
      z.object({
        name: z.string(),
        docId: z.string(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { name, docId } = c.req.valid("json");

      const doc = await getDocById(docId);
      if (!doc || doc.userId !== user.id)
        return c.json({ status: "error", error: "Not Found" }, 404);

      logger.debug("dataroom rename doc req body", { name, docId });

      const updatedDoc = await editDocumentName(name, docId, user.id, doc.kind);

      return c.json({
        status: "ok",
        updatedDoc,
      });
    },
  )

  .put("/doc/:docId/refresh", async (c) => {
    const user = c.var.user;
    const { docId } = c.req.param();

    const res = await onDataroomSyncDatabase({ id: docId, userId: user.id });

    return c.json({
      status: "ok",
      res,
    });
  })

  .put(
    "/doc/:docId/move",
    zValidator(
      "json",
      z.object({
        path: z.string(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { docId } = c.req.param();
      const { path } = c.req.valid("json");
      logger.debug("dataroom move doc ", { docId, path });

      const doc = await getDocById(docId);
      if (!doc || doc.userId !== user.id)
        return c.json({ status: "error", error: "Not Found" }, 404);

      await moveDoc(docId, path);

      return c.json({ status: "ok" });
    },
  )

  .put(
    "/doc/:docId/active",
    zValidator(
      "json",
      z.object({
        chatId: z.string(),
        active: z.boolean(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { docId } = c.req.param();
      const { chatId, active } = c.req.valid("json");
      logger.debug("set doc active", { chatId, docId, active });

      const doc = await getDocById(docId);

      if (!doc || doc.userId !== user.id)
        return c.json({ status: "error", error: "Not Found" }, 404);

      await setDocActive({ chatId, docId }, active);

      return c.json({ status: "ok", doc });
    },
  )

  .get("/doc/:docId/download", async (c) => {
    const user = c.var.user;
    const { docId } = c.req.param();

    const doc = await getDocById(docId);
    if (!doc || doc.userId !== user.id || !doc?.link)
      return c.json({ status: "error", error: "Not Found" }, 404);

    const url = await minio.presignedUrl("GET", "docs", doc.link);
    const response = await fetch(url);
    if (!response.ok)
      return c.json({ status: "error", error: "Failed to fetch file" }, 500);

    c.header("Content-Disposition", `attachment; filename="${doc.name}"`);
    c.header(
      "Content-Type",
      response.headers.get("Content-Type") || "application/octet-stream",
    );

    //fix me any
    return c.body(response.body as any, 200);
  })

  .put(
    "/folder/:folderId/active",
    zValidator(
      "json",
      z.object({
        chatId: z.string(),
        active: z.boolean(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { folderId } = c.req.param();
      const { chatId, active } = c.req.valid("json");
      logger.debug("set folder active req body", { folderId, chatId, active });

      const folder = await getDocById(folderId);
      const folderContent = await getAppDocs(folderId);

      if (!folder || folder.userId !== user.id)
        return c.json({ status: "error", error: "Not Found" }, 404);

      await setFolderActive(chatId, active, folderId);

      return c.json({ status: "ok", docs: folderContent });
    },
  )

  .put(
    "/folder/:folderId/move",
    zValidator(
      "json",
      z.object({
        path: z.string(),
      }),
    ),
    async (c) => {
      const user = c.var.user;
      const { folderId } = c.req.param();
      const { path } = c.req.valid("json");
      logger.debug("dataroom move folder req body", { folderId, path });

      const folder = await getDocById(folderId);
      if (!folder || folder.userId !== user.id)
        return c.json({ status: "error", error: "Not Found" }, 404);

      await moveFolder(folderId, path, user.id);

      return c.json({ status: "ok" });
    },
  );

export type DocsRoute = typeof docs;
