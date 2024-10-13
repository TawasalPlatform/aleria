export const parsePdfFile = async (file: Blob) => {
  const { PDFLoader } = await import("langchain/document_loaders/fs/pdf");
  const pdfjsLib = await import("pdfjs-dist/legacy/build/pdf.mjs");

  const loader = new PDFLoader(file, {
    splitPages: true,
  });
  //parse contents
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const loaded = await loader.parse(buffer, {});

  //get pages count
  const unintArr = new Uint8Array(buffer);
  const loadingTask = pdfjsLib.getDocument(unintArr);
  const pdf = await loadingTask.promise;
  const pageCount = pdf.numPages;

  // Create an object to store the page content
  const pageContentMap: Record<string, string> = {};

  // Populate the page content map with parsed content
  for (const page of loaded) {
    if (page.metadata.loc && page.metadata.loc.pageNumber) {
      pageContentMap[page.metadata.loc.pageNumber] = page.pageContent;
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
