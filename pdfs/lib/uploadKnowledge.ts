import { setPresentation } from "@/app/actions";
import { Document, Presentation } from "@/types/common";

export const uploadKnowledge = async (file: File, presentation: Presentation) => {
  const formData = new FormData();
  formData.append("file", file);

  const { id, knowledge } = presentation || [];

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
    console.log(`File uploaded successfully ${file.name}:`, data);
    await setPresentation({
      ...presentation,
      knowledge: [
        ...knowledge,
        ...data.map(({ doc_id, doc_metadata }) => ({
          name: doc_metadata.file_name,
          doc_id,
        })),
      ],
    });
  } catch (err) {
    console.log(`uploading file ${file.name}: ${err}`);
    throw err;
  }
};
