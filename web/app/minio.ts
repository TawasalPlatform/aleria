import "server-only";

import * as Minio from "minio";

export const minio = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT_URL ?? "localhost",
  port: parseInt(process.env.MINIO_ENDPOINT_PORT!) || 9000,
  useSSL: process.env.NODE_ENV === "development" ? false : false,
  accessKey: process.env.MINIO_ACCESS_KEY!,
  secretKey: process.env.MINIO_SECRET_KEY!,
});

export async function getPresignedUrl({
  bucket,
  filePath,
}: {
  bucket: string;
  filePath: string;
}) {
  return await minio.presignedUrl("GET", bucket, filePath);
}
