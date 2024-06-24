import * as Minio from "minio";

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
