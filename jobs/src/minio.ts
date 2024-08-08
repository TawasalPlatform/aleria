import * as fs from "fs";
import JSZip from "jszip";
import * as Minio from "minio";
import path from "path";

export const minio = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT_URL ?? "localhost",
  port: parseInt(process.env.MINIO_ENDPOINT_PORT!) || 9000,
  useSSL: process.env.NODE_ENV === "development" ? false : false,
  accessKey: process.env.MINIO_ACCESS_KEY!,
  secretKey: process.env.MINIO_SECRET_KEY!,
});

export async function getObjectUrl({
  bucket,
  objectName,
}: {
  bucket: string;
  objectName: string;
}) {
  return await new Promise<string>(async (resolve, reject) => {
    minio.presignedGetObject(
      bucket,
      objectName,
      24 * 60 * 60,
      function (err, presignedUrl) {
        if (err) return reject(err);
        resolve(presignedUrl);
      },
    );
  });
}

export async function uploadObjectFile({
  bucket,
  filePath,
  file,
}: {
  bucket: string;
  filePath: string;
  file: File;
}) {
  const { Client } = await import("minio");

  const minio = new Client({
    endPoint: process.env.MINIO_ENDPOINT_URL ?? "localhost",
    port: parseInt(process.env.MINIO_ENDPOINT_PORT!) || 9000,
    useSSL: process.env.NODE_ENV === "development" ? false : false,
    accessKey: process.env.MINIO_ACCESS_KEY!,
    secretKey: process.env.MINIO_SECRET_KEY!,
  });

  const buffer = Buffer.from(await file.arrayBuffer());

  return minio.putObject(bucket, filePath, buffer, buffer.length, {
    "Content-Type": "application/octet-stream",
  });
}

export async function uploadObjectBuffer({
  bucket,
  filePath,
  buffer,
}: {
  bucket: string;
  filePath: string;
  buffer: Buffer;
}) {
  const { Client } = await import("minio");

  const minio = new Client({
    endPoint: process.env.MINIO_ENDPOINT_URL ?? "localhost",
    port: parseInt(process.env.MINIO_ENDPOINT_PORT!) || 9000,
    useSSL: process.env.NODE_ENV === "development" ? false : false,
    accessKey: process.env.MINIO_ACCESS_KEY!,
    secretKey: process.env.MINIO_SECRET_KEY!,
  });

  return minio.putObject(bucket, filePath, buffer, buffer.length, {
    "Content-Type": "application/octet-stream",
  });
}

export async function getObjectByName({
  bucket,
  objectName,
}: {
  bucket: string;
  objectName: string;
}): Promise<Buffer> {
  return new Promise(async (resolve, reject) => {
    const stream = await minio.getObject(bucket, objectName);

    const chunks: Buffer[] = [];

    stream.on("data", (chunk) => chunks.push(chunk));
    stream.on("error", (err) => reject(err));
    stream.on("end", () => resolve(Buffer.concat(chunks)));
  });
}

export async function deleteObjectByName(bucket: string, objectName: string) {
  try {
    await minio.removeObject(bucket, objectName);
  } catch (err) {
    console.log("Unable to remove object", err);
  }
}

export async function downloadMinioFolder(
  bucket: string,
  fileNames: (string | undefined)[],
  userId: string,
): Promise<string | undefined> {
  if (fileNames) {
    const zip = new JSZip();
    await Promise.all(
      fileNames?.map(async (name) => {
        if (name) {
          const fileData = await getObjectByName({
            bucket,
            objectName: `${userId}/${name}`,
          });
          zip.file(name, fileData);
        }
      }),
    );

    const zipData = await zip.generateAsync({ type: "nodebuffer" });

    const filePath = path.join("/tmp", `archive.zip`);

    fs.writeFileSync(filePath, zipData);
    return `${process.env.ACTIONS_URL}${filePath}`;
  } else return;
}

export async function copyObjectByName(
  bucket: string,
  objectName: string | undefined,
  fileName: string | null | undefined,
  userId: string,
) {
  try {
    const conds = new Minio.CopyConditions();
    if (fileName && objectName) {
      const res = await minio.copyObject(
        bucket,
        `${userId}/${fileName}`,
        `${bucket}/${objectName}`,
        conds,
      );
      console.log("copy result: ", { res });
    }

    console.log(`Object ${objectName} copied`);
  } catch (err) {
    console.log("Unable copy object", err);
  }
}
