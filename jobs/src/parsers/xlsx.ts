export const parseSheets = async (file: Buffer) => {
  const XLSX = await import("xlsx");

  const workbook = XLSX.read(file);
  const sheetNames = workbook.SheetNames;
  const pages = sheetNames.map((sheetName) => {
    return XLSX.utils.sheet_to_csv(workbook.Sheets[sheetName]);
  });

  return pages;
};
