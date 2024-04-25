import { parsePdfFile } from "@/src/lib/parsers/parsePdf";
import { parseExcel } from "@/src/lib/parsers/parseExcel";
import { parseDocx } from "@/src/lib/parsers/parseDocx";
import { getTextFromPPTX } from "@/src/lib/parsers/parsePptx";
import { parseCsv } from "@/src/lib/parsers/parseCsv";

export const defineParserByExt = async (ext: string, filePath: string) => {
  switch (ext) {
    case ".pdf":
      return await parsePdfFile(filePath);
    case ".xls":
      return await parseExcel(filePath);
    case ".xlsx":
      return await parseExcel(filePath);
    case ".docx":
      return await parseDocx(filePath);
    case ".pptx":
      return await getTextFromPPTX(filePath);
    case ".csv":
      return await parseCsv(filePath);
  }
}