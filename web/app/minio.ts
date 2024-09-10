import "server-only";

import * as Minio from "minio";

export const minio = new Minio.Client({
  // endPoint: process.env.MINIO_ENDPOINT_URL ?? "localhost",
  endPoint: "da0312d71077.ngrok.app",
  // port: parseInt(process.env.MINIO_ENDPOINT_PORT!) || 9000,
  port: 443,
  // useSSL: process.env.NODE_ENV !== "development" ? false : false,
  useSSL: true,
  accessKey: process.env.MINIO_ACCESS_KEY!,
  secretKey: process.env.MINIO_SECRET_KEY!,
});

export async function getObjectUrl({
  bucket,
  name,
}: {
  bucket: string;
  name: string;
}) {
  return await new Promise<string>(async (resolve, reject) => {
    minio.presignedGetObject(
      bucket,
      name,
      24 * 60 * 60,
      function (err, presignedUrl) {
        if (err) return reject(err);
        resolve(presignedUrl);
      },
    );
  });
}

export async function listObjects({
  bucket,
  prefix,
  recursive,
  startAfter,
}: {
  bucket: string;
  prefix?: string;
  recursive?: boolean;
  startAfter?: string;
}) {
  return await new Promise<Minio.BucketItemWithMetadata[]>(
    async (resolve, reject) => {
      const stream = minio.extensions.listObjectsV2WithMetadata(
        bucket,
        prefix,
        recursive,
        startAfter,
      );

      const objects: Minio.BucketItemWithMetadata[] = [];

      stream.on("data", function (obj) {
        objects.push(obj);
      });
      stream.on("end", function () {
        resolve(objects);
      });
      stream.on("error", function (err) {
        reject(err);
      });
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
  return minio.putObject(bucket, filePath, buffer, buffer.length, {
    "Content-Type": "application/octet-stream",
  });
}
