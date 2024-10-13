import { minio } from "@aleria/upload/src/minio";
import { Hono } from "hono";

const images = new Hono();

function toArrayBuffer(buffer: Buffer) {
  const arrayBuffer = new ArrayBuffer(buffer.length);
  const view = new Uint8Array(arrayBuffer);
  for (let i = 0; i < buffer.length; ++i) {
    view[i] = buffer[i];
  }
  return arrayBuffer;
}

images.get("/:imageName", async (c) => {
  const imageName = c.req.param("imageName");
  try {
    // Get object info from Minio
    const stat = await minio.statObject("images", imageName);

    // Set Content-Type header based on the object's content-type
    c.header("Content-Type", stat.metaData["content-type"]);

    // Get the object data from Minio
    const imageData = await minio.getObject("images", imageName);

    // Read the entire buffer
    const buffer = await new Promise<Buffer>((resolve, reject) => {
      const chunks: Buffer[] = [];
      imageData.on("data", (chunk) => chunks.push(chunk));
      imageData.on("error", reject);
      imageData.on("end", () => resolve(Buffer.concat(chunks)));
    });

    // Send the buffer as the response body
    return c.body(toArrayBuffer(buffer));
  } catch (err) {
    console.error(`Error fetching image ${imageName}:`, err);
    return c.text("Image not found", 404);
  }
});

export default images;
