import { uploadObjectBuffer } from "@aleria/upload/src/minio";
import { nanoid } from "nanoid";

import spawn from "cross-spawn";

import { Readable } from "stream";
import { pipeline } from "stream/promises";

async function convertPdfPageToPng(
  pdfBytes: Buffer,
  page: number,
): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    const convert = spawn("magick", [
      "-density",
      "300",
      `pdf:-[${page - 1}]`,
      "png:-",
    ]);

    if (!convert.stdin) {
      reject(new Error("convert.stdin is null"));
      return;
    }

    let pngBuffer = Buffer.alloc(0);

    convert.stdout?.on("data", (chunk) => {
      pngBuffer = Buffer.concat([pngBuffer, chunk]);
    });

    convert.on("error", reject);

    convert.stderr?.on("data", (data) => {
      reject(new Error(`ImageMagick error: ${data.toString()}`));
    });

    try {
      await pipeline(Readable.from(pdfBytes), convert.stdin);

      convert.on("close", (code) => {
        if (code !== 0) {
          reject(new Error(`Process exited with code ${code}`));
        } else {
          resolve(pngBuffer);
        }
      });
    } catch (err) {
      reject(err);
    }
  });
}

export async function getIdOfImageOfPdfPage(
  buffer: Buffer,
  fileName: string,
  page: number,
) {
  const pageBuffer = await convertPdfPageToPng(buffer, page);
  const id = `${nanoid(32)}-page-${page}.png`;

  await uploadObjectBuffer({
    bucket: "images",
    filePath: id,
    buffer: pageBuffer,
  });

  return id;
}
