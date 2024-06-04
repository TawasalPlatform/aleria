import { parseDocx } from "@/src/lib/parsers/docx";
import { parsePdfFile } from "@/src/lib/parsers/pdf";
import { getTextFromPPTX } from "@/src/lib/parsers/pptx";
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
    case ".docx":
      return parseDocx(blob);
    case ".pptx":
      return getTextFromPPTX(file);
  }
};
