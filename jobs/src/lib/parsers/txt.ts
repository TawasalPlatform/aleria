import { chunk } from "lodash";

export const parseTxt = async (file: Buffer) => {
  const content = file.toString("utf-8");
  const pages = chunk(content, 4444);
  const contentByPages: Record<string, string> = {};

  pages.map((content, index) => {
    contentByPages[index] = content.join("");
  });
  return contentByPages;
};
