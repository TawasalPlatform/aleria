export const parsePdfFile = async (file: Blob) => {
  const { PDFLoader } = await import("langchain/document_loaders/fs/pdf"); // Lord, forgive me

  const loader = new PDFLoader(file, {
    splitPages: true,
  });

  const loaded = await loader.load();

  return loaded.map(({ pageContent }) => pageContent);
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
