"use client";

import { useState } from "react";

import { toast } from "sonner";
import Chat from "@/components/Chat";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { nanoid } from "ai";
import {
  redirect,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import { useDebouncedCallback } from "use-debounce";

import { create } from "@/app/actions";
import { Agent } from "@/types/common";
import CreateAgentForm from "@/app/create/CreateAgentForm";

export default function Create() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const initialAgent: Agent = {
    name: searchParams.get("name") || "",
    description: searchParams.get("description") || "",
    instructions: searchParams.get("instructions") || "",
    id: nanoid(),
    knowledge: [],
    history: [],
  };

  const [isFilesLoading, setIsFilesLoading] = useState(false);
  const [tabState, setTabState] = useState<string>("configure");
  const [agent, setAgent] = useState<Agent>(initialAgent);

  const handleSearch = useDebouncedCallback(
    (key: keyof Agent, term: string) => {
      const params = new URLSearchParams(searchParams);
      if (term) {
        params.set(key, term);
        setAgent({ ...agent, [key]: term });
      } else {
        params.delete(key);
        setAgent({ ...agent, [key]: initialAgent[key] });
      }
      replace(`${pathname}?${params.toString()}`);
    },
    300,
  );

  const handleDeleteFile = (fileName: string) => {
    const updatedKnowledge = agent.knowledge.filter(
      (file) => file.name != fileName,
    );
    setAgent((prevAgent) => ({
      ...prevAgent,
      knowledge: updatedKnowledge,
    }));
  };

  async function onSubmit(formData: FormData) {
    const id = nanoid();
    try {
      await create(id, formData, agent.knowledge);

      toast("Saved " + formData.get("name"));
    } catch (err) {
      console.log("error while creating agent");
      throw err;
    }
    redirect("/chat/" + id);
  }

  return (
    <div className="flex flex-col md:flex-row w-full relative max-h-[calc(100vh_+_100px)] overflow-hidden">
      <Tabs
        defaultValue="configure"
        className={`flex justify-center pt-4 md:hidden`}
      >
        <TabsList>
          <TabsTrigger
            value="configure"
            onClick={() => setTabState("configure")}
          >
            New Agent
          </TabsTrigger>
          <TabsTrigger value="preview" onClick={() => setTabState("preview")}>
            Preview
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <section
        className={`${
          tabState === "preview" ? "hidden" : "flex"
        } flex-col md:flex md:bg-card w-full md:w-1/2 p-4`}
      >
        <h1 className="w-full mx-auto text-center text-lg font-semibold mb-2 hidden md:inline">
          Create New Agent
        </h1>
        <CreateAgentForm
          onSubmit={onSubmit}
          agent={agent}
          handleSearch={handleSearch}
          searchParams={searchParams}
          isFilesLoading={isFilesLoading}
          setIsFilesLoading={setIsFilesLoading}
          setAgent={setAgent}
          onDelete={handleDeleteFile}
        />
      </section>

      <section
        className={`${
          tabState === "preview" ? "hidden" : "flex"
        } flex-col md:flex border-l w-full md:w-1/2 items-center pt-4`}
      >
        <h1 className="w-full mx-auto text-center text-lg font-semibold mb-2 hidden md:inline">
          Preview
        </h1>
        <Chat agent={agent} preview />
      </section>
    </div>
  );
}
