import { uploadObjectBuffer } from "@aleria/upload/src/minio";
import { nanoid } from "nanoid";

export async function getIdOfImageOfPdfPage(
  buffer: Buffer,
  fileName: string,
  page: number,
) {
  const { pdf } = await import("pdf-to-img");
  const document = await pdf(buffer, { scale: 3 });

  const pageBuffer = await document.getPage(page);
  const id = `${nanoid(32)}-page-${page}.png`;

  await uploadObjectBuffer({
    bucket: "images",
    filePath: id,
    buffer: pageBuffer,
  });

  return id;
}
