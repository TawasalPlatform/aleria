import { createAction } from "@aleria/actions/src/utils/create";
import { ulogger } from "@aleria/actions/src/utils/logger";
import { db, docs, getFolderDocs } from "@aleria/db";
import { downloadMinioFolder, getObjectUrl } from "@aleria/jobs/src/minio";
import { eq } from "drizzle-orm";

export const prepare_download = createAction({
  name: "prepare_download",
  prompt: `Use this function if user asks to download file or folder from dataroom. Important, link for downloading folder zip is single-use and expires immediately after 1 download.`,

  schema: {
    docId: "file id",
  },

  action: async function (payload) {
    const { userId, params } = payload;
    const logger = ulogger({ id: userId });

    try {
      const doc = await db.query.docs.findFirst({
        where: eq(docs.id, params.docId),
      });

      if (!doc) {
        return { error: "Couldn't find such file" };
      }

      logger.debug("doc: ", doc);

      if (doc.kind === "folder" && doc.name) {
        const nested = (await getFolderDocs(doc.name, userId)) || [];
        const url = await downloadMinioFolder("docs", nested, doc.name);

        return {
          result: "Success, DO NOT PROVIDE THIS URL TO USER",
          url,
          fileName: doc.name,
          active: true,
        };
      }

      if (doc.kind === "file") {
        const url = await getObjectUrl({
          bucket: "docs",
          objectName: `${userId}/${doc.name}`,
        });

        return {
          result: "Success, DO NOT PROVIDE THIS URL TO USER",
          url,
          fileName: doc.name,
          active: true,
        };
      }
    } catch (err) {
      logger.debug("error downloading file: ", { err });
      return { error: "Error downloading file" };
    }
  },
});
