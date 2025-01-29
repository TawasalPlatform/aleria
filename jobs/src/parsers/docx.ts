export const parseDocx = async (file: Blob) => {
  const mammoth = (await import("mammoth")).default;
  const { chunk } = (await import("lodash")).default;

  try {
    const arrayBuffer = await file.arrayBuffer();

    const options = {
      buffer: Buffer.from(arrayBuffer),
    };

    const result = await mammoth.extractRawText(options);

    const pages = chunk(result.value.split(""), 4444);
    return pages.map((page) => page.join(""));
  } catch (error: any) {
    console.error("Error parsing DOCX:", error);
    throw new Error(`Failed to parse DOCX file: ${error.message}`);
  }
};
