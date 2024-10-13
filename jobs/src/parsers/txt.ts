import { chunk } from "lodash";

export const parseTxt = async (file: Buffer) => {
  const content = file.toString("utf-8");
  const pages = chunk(content, 4444);
  const contentByPages: string[] = [];

  pages.map((content, index) => {
    contentByPages.push(content.join(""));
  });
  return contentByPages;
};
