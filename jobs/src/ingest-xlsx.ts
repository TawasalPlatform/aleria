import { getUserById, nanoid, report } from "@aleria/db";
import { sendEvent } from "@aleria/db/send-ws-event";
import { client } from "@aleria/jobs/src/trigger";
import { getObjectByName, uploadObjectBuffer } from "@aleria/upload/src/minio";
import { writeToBuffer } from "@fast-csv/format";
import { invokeTrigger } from "@trigger.dev/sdk";
import path from "path";
import z from "zod";
import { ingestCsv } from "./ingest-csv";
import { parseSheets } from "./parsers/xlsx";

export const ingestXlsx = client.defineJob({
  id: "ingest-xlsx-file",
  name: "ingest xlsx",
  version: "1.0.0",
  trigger: invokeTrigger({
    schema: z.object({
      userId: z.string(),
      chatId: z.string().nullish(),
      filePath: z.string(),
      name: z.string(),
    }),
  }),
  onFailure: async (run) => {
    const { organization, project, job } = run;
    const { userId, name } = run.invocation.payload;
    const error = run.error.message;

    const user = await getUserById(userId);
    const jobLink = `${process.env.NEXT_PUBLIC_TRIGGER_API_URL}/orgs/${organization.slug}/projects/${project.slug}/jobs/${job.id}/runs/${run.id}`;

    await sendEvent({
      event: "xlsx_error",
      payload: { userId, name, error },
      userId,
    });

    await report(
      `❓ xlsx ${name} of user ${user?.email} ingest failed \n error: \`${error}\`\n\n[job link](${jobLink})`,
    );
  },
  run: async (payload, io) => {
    const { userId, name, chatId, filePath } = payload;

    await io.logger.debug("getting file from minio: ", { filePath });

    const file = await getObjectByName({
      bucket: "docs",
      objectName: filePath,
    });

    const sheets = await io.runTask("parse sheets of file", async () => {
      return await parseSheets(file);
    });

    await Promise.all(
      sheets.map(async (sheet) => {
        const rows = sheet
          .split("\n")
          .map((line) =>
            line.split(",").map((cell) => cell.trim().replace(";", "")),
          );

        const sheetBuffer = await writeToBuffer(rows, { delimiter: "," });
        const withoutExt = path.parse(name).name;
        const sheetName = `${nanoid()} sheet of ${withoutExt}.csv`;

        await uploadObjectBuffer({
          bucket: "docs",
          filePath: `${userId}/${sheetName}`,
          buffer: sheetBuffer,
        });

        await ingestCsv.invoke(`ingest csv of sheet ${sheetName}`, {
          userId,
          filePath: `${userId}/${sheetName}`,
          chatId,

          name: sheetName,
        });
      }),
    );
  },
});
