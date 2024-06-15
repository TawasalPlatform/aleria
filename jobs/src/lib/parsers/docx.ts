import { DocxLoader } from "langchain/document_loaders/fs/docx";
import { chunk } from "lodash";

export const parseDocx = async (file: Blob) => {
  const loader = new DocxLoader(file);
  const content = await loader.load();
  const pages = chunk(content[0].pageContent.split(""), 4444);
  const contentByPages: Record<string, string> = {};

  pages.map((content, index) => {
    contentByPages[index] = content.join("");
  });

  return contentByPages;
};
