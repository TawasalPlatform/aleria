import { setAgent } from "@/app/actions";
import { Agent, Document } from "@/types/common";

export const uploadKnowledge = async (file: File, agent: Agent) => {
    const formData = new FormData();
    formData.append("file", file);

    const { id, knowledge } = agent

    try {
        const response = await fetch("https://aleria2.stage.twl.ae/v1/ingest", {
            method: "POST",
            body: formData,
            headers: {
                Accept: "application/json",
            },
        });

        const { data }: { data: Document[] } = await response.json();
        console.log(`File uploaded successfully ${file.name}:`, data);
        await setAgent(id, {
            ...agent, knowledge: [...knowledge, ...data.map(({ doc_id, doc_metadata }) => ({
                name: doc_metadata.file_name,
                doc_id,
            })),]
        });
    } catch (error) {
        console.error(`Error uploading file ${file.name}:`, error);
        throw error;
    }
};