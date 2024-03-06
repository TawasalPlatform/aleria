"use client";

import { updateAgent } from "@/app/actions";
import { toast } from "sonner";
import { redirect } from "next/navigation";
import EditAgentForm from "@/app/agents/[id]/edit/EditAgentForm";
import Chat from "@/components/Chat";
import { Agent } from "@/types/common";

export const EditAgent = ({ agent }: { agent: Agent }) => {
  const { id } = agent || {};

  async function onSubmit(formData: FormData) {
    const name = formData.get("name");
    const instructions = formData.get("instructions");
    const description = formData.get("description");
    const actions_prompt = formData.get("actions_prompt")
    try {
      await updateAgent(id, {
        ...agent,
        name: name,
        instructions: instructions,
        description: description,
        actions_prompt: actions_prompt,
      });
      toast("Saved " + formData.get("name"));
    } catch (err) {
      console.log("error while creating agent");
      throw err;
    }
    redirect("/chat/" + id);
  }

  return (
    <div className="flex flex-col md:flex-row w-full relative max-h-[calc(100vh_+_100px)] overflow-hidden">
      <section
        className={`flex-col md:flex md:bg-card w-full md:w-1/2 p-4`}
      >
        <h1 className="w-full mx-auto text-center text-lg font-semibold mb-2 hidden md:inline">
          Agent settings
        </h1>
        <EditAgentForm
          onSubmit={onSubmit}
          agent={agent}
          // onDelete={handleDeleteFile}
        />
      </section>

      <section
        className={`flex-col md:flex border-l w-full md:w-1/2 items-center pt-4`}
      >
        <h1 className="w-full mx-auto text-center text-lg font-semibold mb-2 hidden md:inline">
          Generate prompt with custom tools
        </h1>
        <Chat agent={agent} preview prompt_generation />
      </section>
    </div>
  );
}