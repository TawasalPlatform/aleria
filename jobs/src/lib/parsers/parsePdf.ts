// Lord, forgive me
import { PDFLoader } from "langchain/document_loaders/fs/pdf";

export const parsePdfFile = (filePath: string) => {
  const loader = new PDFLoader(filePath, {
    splitPages: true,
  });

  return loader.load();
};
