export const parseDocx = async (file: Blob) => {
  const mammoth = (await import("mammoth")).default;
  const TurndownService = (await import("turndown")).default;
  const { chunk } = (await import("lodash")).default;
  const turndownService = new TurndownService();

  try {
    const arrayBuffer = await file.arrayBuffer();

    const options = {
      buffer: Buffer.from(arrayBuffer),
    };

    const markup = await mammoth.convertToHtml(options);
    const markdown = turndownService.turndown(markup.value);

    const pages = chunk(markdown.split(""), 4444);
    return pages.map((page) => page.join(""));
  } catch (error: any) {
    console.error("Error parsing DOCX:", error);
    throw new Error(`Failed to parse DOCX file: ${error.message}`);
  }
};
