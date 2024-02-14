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
    const uploadedFile: Knowledge = {
      name: data[0].doc_metadata.file_name,
      doc_id: data[0].doc_id
    };
    return uploadedFile;
  } catch (err) {
    console.log(`uploading file ${file.name}: ${err}`);
    throw err;
  }
};
