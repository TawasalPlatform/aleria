import { DocxLoader } from "langchain/document_loaders/fs/docx";
import { chunk } from "lodash";

export const parseDocx = async (filePath: string) => {
  const loader = new DocxLoader(filePath);
  const content = await loader.load();
  const pages = chunk(content[0].pageContent.split(""), 4444);
  const contentByPages = {};
  pages.map((content, index) => {
    contentByPages[index] = content.join("");
  });
  return contentByPages;
};
