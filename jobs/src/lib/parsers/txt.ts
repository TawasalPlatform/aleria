import { chunk } from "lodash";
import fs from "fs";

export const parseTxt = async (filePath: string) => {
  const content = fs.readFileSync(filePath, "utf-8");
  const pages = chunk(content, 4444);
  const contentByPages = {};
  pages.map((content, index) => {
    contentByPages[index] = content.join("");
  });
  return contentByPages;
};