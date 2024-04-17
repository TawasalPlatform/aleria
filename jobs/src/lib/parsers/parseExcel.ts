import fs from "fs";
import * as XLSX from "xlsx";

XLSX.set_fs(fs);

interface WorkBook {
  [name: string]: {
    content: string;
  }[];
}

export const parseExcel = async (filePath: string) => {
  const workbook = XLSX.readFile(filePath);
  const sheetNames = workbook.SheetNames;
  const workbookJson: WorkBook = {};
  sheetNames.map((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];
    workbookJson[sheetName] = XLSX.utils.sheet_to_json(worksheet);
  });
  console.log(workbookJson);
  return workbookJson;
};
