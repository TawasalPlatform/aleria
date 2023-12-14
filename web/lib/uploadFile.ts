import { Agent, Document } from "@/types/common";
import { Dispatch, SetStateAction } from "react";

export const uploadFile = async (file: File, fileIndex: number, setAgent: Dispatch<SetStateAction<Agent>>) => {
    const formData = new FormData();
    formData.append("file", file);

    try {
        const response = await fetch("https://aleria2.stage.twl.ae/v1/ingest", {
            method: "POST",
            body: formData,
            headers: {
                Accept: "application/json",
            },
        });

        const { data }: { data: Document[] } = await response.json();
        console.log(`File ${fileIndex + 1} uploaded successfully:`, data);
        setAgent((prevAgent) => ({
            ...prevAgent,
            knowledge: [
                ...prevAgent.knowledge,
                ...data.map(({ doc_id, doc_metadata }) => ({
                    name: doc_metadata.file_name,
                    doc_id,
                })),
            ],
        }));
    } catch (error) {
        console.error(`Error uploading file ${fileIndex + 1}:`, error);
        throw error;
    }
};