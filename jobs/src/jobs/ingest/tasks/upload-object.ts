import { IO } from "@trigger.dev/sdk";

import { uploadObjectBuffer } from "@aleria/jobs/src/minio";

export async function uploadObjectTask(
  cacheKey: string,
  io: IO,
  { buffer, path, bucket }: { buffer: Buffer; path: string; bucket: "docs" },
) {
  const { etag, versionId } = await uploadObjectBuffer({
    bucket,
    buffer,
    filePath: path,
  });

  return { etag, versionId };
}
