import { Document, Knowledge } from "@/types/common";

export const uploadKnowledge = async (file: File) => {
  const formData = new FormData();
  formData.append("file", file);
  console.log('func got file: ', file)
  console.log('file in form data: ', formData.getAll(file.name))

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
    console.log('file uploaded: ', file)

    const { data }: { data: Document[] } = await response.json();
    console.log('got response from server: ', data)
    const uploadedFile: Knowledge = {
      name: data[0].doc_metadata.file_name,
      doc_id: data[0].doc_id
    }
    return uploadedFile
  } catch (err) {
    console.log(`uploading file ${file.name}: ${err}`);
    throw err;
  }
};
