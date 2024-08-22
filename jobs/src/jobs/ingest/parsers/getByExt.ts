import { parseDoc } from "@aleria/jobs/src/jobs/ingest/parsers/doc";
import { parseDocx } from "@aleria/jobs/src/jobs/ingest/parsers/docx";
import { parseMsg } from "@aleria/jobs/src/jobs/ingest/parsers/msg";
import { parsePdfFile } from "@aleria/jobs/src/jobs/ingest/parsers/pdf";
import { getTextFromPPTX } from "@aleria/jobs/src/jobs/ingest/parsers/pptx";
import { parseTxt } from "@aleria/jobs/src/jobs/ingest/parsers/txt";
import { parseExcel } from "@aleria/jobs/src/jobs/ingest/parsers/xlsx";
import workerpool from "workerpool";

const pool = workerpool.pool({
  workerType: "thread",
  minWorkers: "max",
});

export const getParserByExt = async (ext: string, file: Buffer) => {
  const blob = new Blob([file]);
  console.log(pool.stats());

  switch (ext) {
    case ".pdf":
      return await pool.exec(parsePdfFile, [blob]);
    case ".xls":
      return await pool.exec(parseExcel, [file]);
    case ".xlsx":
      return await pool.exec(parseExcel, [file]);
    case ".doc":
      return await pool.exec(parseDoc, [file]);
    case ".docx":
      return await pool.exec(parseDocx, [blob]);
    case ".msg":
      return await pool.exec(parseMsg, [file]);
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
