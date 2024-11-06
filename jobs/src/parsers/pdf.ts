export const parsePdfFile = async (file: Blob) => {
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

  //parse contents
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  //get pages count
  const unintArr = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument(unintArr);
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  // Create an object to store the page content
  const pageContentMap: Record<string, string> = {};

  // Populate the page content map with parsed content
  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageContent = content.items.map((item: any) => item?.str).join("");

    if (page.pageNumber) {
      pageContentMap[page.pageNumber] = pageContent;
    }
  }

  // Ensure all pages are represented, including empty ones
  for (let i = 1; i <= pageCount; i++) {
    if (!pageContentMap[i]) {
      pageContentMap[i] = "empty";
    }
  }

  return pageContentMap;
};

export interface ParsedPdf {
  pageContent: string;
  metadata: Metadata;
}

export interface Metadata {
  source: string;
  blobType: string;
  pdf: Pdf;
  loc: Loc;
}

export interface Pdf {
  version: string;
  info: Info;
  metadata: Metadata2;
  totalPages: number;
}

export interface Info {
  PDFFormatVersion: string;
  IsAcroFormPresent: boolean;
  IsXFAPresent: boolean;
  Title: string;
  Creator: string;
  Producer: string;
  CreationDate: string;
  ModDate: string;
}

export interface Metadata2 {
  _metadata: Metadata3;
}

export interface Metadata3 {
  "xmp:createdate": string;
  "xmp:creatortool": string;
  "xmp:modifydate": string;
  "xmp:metadatadate": string;
  "pdf:producer": string;
  "dc:format": string;
  "dc:title": string;
  "xmpmm:documentid": string;
  "xmpmm:instanceid": string;
}

export interface Loc {
  pageNumber: number;
}
