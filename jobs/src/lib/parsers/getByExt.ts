import { parseDocx } from "@/src/lib/parsers/docx";
import { parsePdfFile } from "@/src/lib/parsers/pdf";
import { getTextFromPPTX } from "@/src/lib/parsers/pptx";
import { parseExcel } from "@/src/lib/parsers/xlsx";
import { parseTxt } from "@/src/lib/parsers/txt";

export const getParserByExt = async (ext: string, filePath: string) => {
  switch (ext) {
    case ".pdf":
      return parsePdfFile(filePath);
    case ".xls":
      return parseExcel(filePath);
    case ".xlsx":
      return parseExcel(filePath);
    case ".docx":
      return parseDocx(filePath);
    case ".pptx":
      return getTextFromPPTX(filePath);
    case ".txt":
      return parseTxt(filePath);
    case ".html":
      return parseTxt(filePath);
    case ".json":
      return parseTxt(filePath);
  }
};
