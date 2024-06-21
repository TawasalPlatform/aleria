export const parseExcel = async (file: Buffer) => {
  const XLSX = await import("xlsx");

  const workbook = XLSX.read(file);
  const sheetNames = workbook.SheetNames;
  const pages = sheetNames.map((sheetName) => {
    const worksheet = workbook.Sheets[sheetName];

    return XLSX.utils.sheet_to_json(worksheet);
  });

  return pages;
};
