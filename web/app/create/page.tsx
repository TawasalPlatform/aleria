"use client";

import { useState } from "react";

import { Input, Label } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/use-toast";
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
import { SubmitButton } from "./SumbitButton";
import { Config } from "@/types/common";
import MultiFileUpload from "@/components/upload";
import { File } from "lucide-react";
import _uniqBy from "lodash.uniqby";

export default function Create() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const [isFilesLoading, setIsFilesLoading] = useState(false);

  const initialConfig: Config = {
    name: searchParams.get("name") || "",
    description: searchParams.get("description") || "",
    instructions: searchParams.get("instructions") || "",
    id: nanoid(),
    knowledge: [],
  };

  const [tabState, setTabState] = useState<string>("configure");
  const [config, setConfig] = useState<Config>(initialConfig);
  const { toast } = useToast();

  const handleSearch = useDebouncedCallback(
    (key: keyof Config, term: string) => {
      const params = new URLSearchParams(searchParams);
      if (term) {
        params.set(key, term);
        setConfig({ ...config, [key]: term });
      } else {
        params.delete(key);
        setConfig({ ...config, [key]: initialConfig[key] });
      }
      replace(`${pathname}?${params.toString()}`);
    },
    300
  );

  async function onSubmit(formData: FormData) {
    const id = nanoid();
    await create(id, formData, config.knowledge);

    toast({
      title: "Saved " + formData.get("name"),
    });

    redirect("/chat/" + id);
  }

  return (
    <div className="flex flex-col md:flex-row w-full relative">
      <Tabs
        defaultValue="configure"
        className={`flex justify-center pt-4 md:hidden`}
      >
        <TabsList>
          <TabsTrigger
            value="configure"
            onClick={() => setTabState("configure")}
          >
            Configure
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
        <form action={onSubmit} className="space-y-4">
          <div className="flex flex-col gap-2">
            <Label>Name</Label>
            <Input
              onChange={(e) => {
                handleSearch("name", e.target.value);
              }}
              defaultValue={searchParams.get("name")?.toString()}
              name="name"
              placeholder="Name your AI"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Description</Label>
            <Input
              onChange={(e) => {
                handleSearch("description", e.target.value);
              }}
              defaultValue={searchParams.get("description")?.toString()}
              name="description"
              placeholder="Add short description about what it does"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Instructions</Label>
            <Textarea
              onChange={(e) => {
                handleSearch("instructions", e.target.value);
              }}
              defaultValue={searchParams.get("instructions")?.toString()}
              name="instructions"
              placeholder="What does it do? What it should behave like? What it should avoid doing? Better to start with You are..."
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label>Knowledge</Label>
            <MultiFileUpload
              isLoading={isFilesLoading}
              setIsLoading={setIsFilesLoading}
              setConfig={setConfig}
              config={config}
            />

            {_uniqBy(config.knowledge, "name").map((item) => (
              <span
                className="text-xs p-1 py-2 border rounded inline-flex text-muted-foreground items-center whitespace-nowrap"
                key={item.doc_id}
              >
                <File size={16} className="mr-1" /> {item.name}
              </span>
            ))}
          </div>
          <SubmitButton isFilesLoading={isFilesLoading} />
        </form>
      </section>

      <section
        className={`${
          tabState === "preview" ? "hidden" : "flex"
        } flex-col md:flex border-l w-full md:w-1/2 items-center pt-4`}
      >
        <h1 className="w-full mx-auto text-center text-lg font-semibold mb-2 hidden md:inline">
          Preview
        </h1>
        <Chat config={config} preview />
      </section>
    </div>
  );
}
