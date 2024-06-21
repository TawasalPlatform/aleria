import { parseDocx } from "@/src/lib/parsers/docx";
import { parsePdfFile } from "@/src/lib/parsers/pdf";
import { getTextFromPPTX } from "@/src/lib/parsers/pptx";
import { parseTxt } from "@/src/lib/parsers/txt";
import { parseExcel } from "@/src/lib/parsers/xlsx";

export const getParserByExt = async (ext: string, file: Buffer) => {
  const blob = new Blob([file]);

  switch (ext) {
    case ".pdf":
      return parsePdfFile(blob);
    case ".xls":
      return parseExcel(file);
    case ".xlsx":
      return parseExcel(file);
    case ".doc":
      return parseDocx(blob);
    case ".docx":
      return parseDocx(blob);
    case ".pptx":
      return getTextFromPPTX(file);
    case ".txt":
      return parseTxt(file);
    case ".html":
      return parseTxt(file);
    case ".json":
      return parseTxt(file);
  }
};
