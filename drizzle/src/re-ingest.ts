import FormData from "form-data";
import fs from "fs";
import fetch, { RequestInit } from "node-fetch";
import path from "path";

interface FileInfo {
  id: string;
  user: string;
}

const fileMap: { [key: string]: FileInfo[] } = {
  "test.json": [{ id: "some-nanoid", user: "some-uuid" }],
};
const result = await db.query.agents.findMany({
  where: eq(agents.user, user.id),
  orderBy: [desc(agents.createdAt)],
});
const processFiles = async () => {
  for (const [fileName, fileInfos] of Object.entries(fileMap)) {
    const filePath = path.join(__dirname, fileName);

    if (!fs.existsSync(filePath)) {
      console.error(`File ${filePath} does not exist.`);
      continue;
    }

    const fileStream = fs.createReadStream(filePath);

    for (const fileInfo of fileInfos) {
      const form = new FormData();
      form.append("file", fileStream);
      form.append("id", fileInfo.id);
      form.append("user", fileInfo.user);

      const requestOptions: RequestInit = {
        method: "POST",
        body: form,
        headers: form.getHeaders(),
      };

      try {
        const response = await fetch("YOUR_ENDPOINT_URL", requestOptions);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.log(
          `Successfully uploaded ${fileName} for user ${fileInfo.user}:`,
          data,
        );
      } catch (error) {
        console.error(
          `Failed to upload ${fileName} for user ${fileInfo.user}:`,
          error,
        );
      }
    }
  }
};

processFiles().catch(console.error);
