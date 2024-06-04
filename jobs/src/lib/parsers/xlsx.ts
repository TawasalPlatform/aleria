import * as XLSX from "xlsx";

interface WorkBook {
  [name: string]: {
    content: string;
  }[];
}

export const parseExcel = async (file: Buffer) => {
  const workbook = XLSX.read(file);
  const sheetNames = workbook.SheetNames;
  const workbookJson: WorkBook = {};
  sheetNames.map((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];
    workbookJson[sheetName] = XLSX.utils.sheet_to_json(worksheet);
  });
  return workbookJson;
};
