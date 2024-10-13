export const parseDocx = async (file: Blob) => {
  const { DocxLoader } = await import("langchain/document_loaders/fs/docx");
  const { chunk } = (await import("lodash")).default;

  const loader = new DocxLoader(file);
  const content = await loader.load();
  const pages = chunk(content[0].pageContent.split(""), 4444);

  const contentByPages = pages.map((content) => {
    return content.join("");
  });

  return contentByPages;
};
