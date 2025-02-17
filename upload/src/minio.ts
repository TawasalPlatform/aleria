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

export async function uploadObjectStream({
  bucket,
  filePath,
  file,
}: {
  bucket: string;
  filePath: string;
  file: File;
}) {
  const { Client } = await import("minio");
  const { Readable } = (await import("node:stream")).default;

  const minio = new Client({
    endPoint: process.env.MINIO_ENDPOINT_URL ?? "localhost",
    port: parseInt(process.env.MINIO_ENDPOINT_PORT!) || 9000,
    useSSL: process.env.NODE_ENV === "development" ? false : false,
    accessKey: process.env.MINIO_ACCESS_KEY!,
    secretKey: process.env.MINIO_SECRET_KEY!,
  });

  return await minio.putObject(
    bucket,
    filePath,
    Readable.from(file.stream() as any),
    undefined,
    {
      "Content-Type": file.type || "application/octet-stream",
    },
  );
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

  return await minio.putObject(bucket, filePath, buffer, buffer.length, {
    "Content-Type": file.type || "application/octet-stream",
  });
}

export async function uploadObjectBlob(
  bucket: string,
  filePath: string,
  blob: Blob,
) {
  const { Client } = await import("minio");

  const minio = new Client({
    endPoint: process.env.MINIO_ENDPOINT_URL ?? "localhost",
    port: parseInt(process.env.MINIO_ENDPOINT_PORT!) || 9000,
    useSSL: process.env.NODE_ENV === "development" ? false : false,
    accessKey: process.env.MINIO_ACCESS_KEY!,
    secretKey: process.env.MINIO_SECRET_KEY!,
  });

  return minio.putObject(
    bucket,
    filePath,
    Buffer.from(await blob.arrayBuffer()),
    blob.size,
    {
      "Content-Type": blob.type ?? "application/octet-stream",
    },
  );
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

export async function listObjects(
  bucketName: string,
  prefix?: string,
): Promise<Minio.BucketItem[]> {
  return new Promise(async (resolve, reject) => {
    console.log({ bucketName, prefix });

    const stream = minio.listObjectsV2(bucketName, `${prefix}/`);

    const objects: Minio.BucketItem[] = [];

    stream.on("data", (obj) => objects.push(obj));
    stream.on("error", (err) => reject(err));
    stream.on("end", () => resolve(objects));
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

export async function getObjectStream({
  bucket,
  objectName,
}: {
  bucket: string;
  objectName: string;
}) {
  return await minio.getObject(bucket, objectName);
}

export async function deleteObjectByName(bucket: string, objectName: string) {
  await minio.removeObject(bucket, objectName);
}

export async function copyObjectByName(
  bucket: string,
  objectName: string | undefined,
  fileName: string | null | undefined,
  userId: string,
) {
  const conds = new Minio.CopyConditions();

  if (fileName && objectName) {
    const res = await minio.copyObject(
      bucket,
      `${userId}/${fileName}`,
      `${bucket}/${objectName}`,
      conds,
    );

    return res;
  }
}
