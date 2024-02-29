import { Agent, Document, Knowledge } from "@/types/common";

export const uploadKnowledge = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);

  try {
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/v1/ingest`,
      {
        method: "POST",
        body: formData,
        headers: {
          Accept: "application/json",
        },
      }
    );

    const { data }: { data: Document[] } = await response.json();
    const uploadedFiles: Knowledge[] = [];
    data.map(({doc_id, doc_metadata}) => {
      uploadedFiles.push({
        name: doc_metadata.file_name,
        doc_id,
      })
    })
    return uploadedFiles;
  } catch (err) {
    console.log(`uploading file ${file.name}: ${err}`);
    throw err;
  }
};
