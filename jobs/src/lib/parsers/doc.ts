export const parseDoc = async (file: Buffer) => {
  const { chunk } = (await import("lodash")).default;
  const WordExtractor = (await import("word-extractor")).default;

  const nodeBuffer = Buffer.from(file);
  const extractor = new WordExtractor();
  const extracted = await extractor.extract(nodeBuffer);

  const content = extracted.getBody();
  const pages = chunk(content.split(""), 4444);

  const contentByPages = pages.map((content) => {
    return content.join("");
  });

  return contentByPages;
};
