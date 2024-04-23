import { chunk } from "lodash";
import fs from "fs";

export const parseCsv = async (filePath: string) => {
  const csvData = fs.readFileSync(filePath, "utf8");
  const pages = chunk(csvData.split("\n"), 1024);
  const contentByPages = {};
  pages.map((content, index) => {
    contentByPages[index] = content.join("");
  })
  return contentByPages;
};