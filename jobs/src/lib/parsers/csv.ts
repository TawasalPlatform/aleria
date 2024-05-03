import fs from "fs";
import { chunk } from "lodash";

export const parseCsv = async (filePath: string) => {
  const csvData = fs.readFileSync(filePath, "utf8");
  const pages = chunk(csvData.split("\n"), 256);
  const contentByPages = {};
  pages.map((content, index) => {
    contentByPages[index] = content.join("");
  });
  return contentByPages;
};
