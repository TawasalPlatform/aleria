import { uploadObjectBuffer } from "@aleria/jobs/src/minio";
import { nanoid } from "nanoid";

export async function parseScan(buffer: Buffer) {
  const { pdf } = await import("pdf-to-img");
  let counter = 1;
  const urls = [];

  const document = await pdf(buffer, { scale: 3 });

  for await (const image of document) {
    const page1buffer = await document.getPage(counter);
    const url = `${nanoid(12)}-scannedImage.png`;

    await uploadObjectBuffer({
      bucket: "images",
      filePath: url,
      buffer: page1buffer,
    });
    urls.push(url);
  }

  return urls;
}
