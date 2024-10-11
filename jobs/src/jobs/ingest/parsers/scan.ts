import { uploadObjectBuffer } from "@aleria/jobs/src/minio";
import { nanoid } from "nanoid";

export async function parseScan(
  buffer: Buffer,
  fileName: string,
  page: number,
) {
  try {
    const { pdf } = await import("pdf-to-img");
    const document = await pdf(buffer, { scale: 3 });

    const pageBuffer = await document.getPage(page);
    const url = `${nanoid(12)}-page-${page}-of-${fileName}.png`;

    await uploadObjectBuffer({
      bucket: "images",
      filePath: url,
      buffer: pageBuffer,
    });

    return url;
  } catch (err) {
    console.error(`error converting page ${page} of ${fileName} to png`, err);
  }
}
