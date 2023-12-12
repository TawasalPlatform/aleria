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
import { ScrollArea } from "@/components/ui/scroll-area";

const initialConfig: Config = {
  name: "",
  description: "",
  instructions: "",
  id: "0",
  knowledge: [],
  starters: [""],
} as const;

export default function Create() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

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

    await create(id, formData);

    toast({
      title: "Saved " + formData.get("name"),
    });

    redirect("/chat/" + id);
  }

  return (
    <div className="flex flex-col md:flex-row w-full h-screen relative">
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
        } md:flex md:bg-card w-full justify-center md:w-1/2`}
      >
        <div className="h-full grow overflow-hidden">
          <div className="flex h-full flex-col px-2 pt-2">
            <p className="w-full mx-auto text-center text-lg font-medium pt-2 hidden md:inline">
              Create New Agent
            </p>
            <div className="grow overflow-hidden">
              <div className="flex h-full grow flex-col overflow-y-auto px-2 pt-5 text-sm">
                <div className="flex-grow flex-1">
                  <form action={onSubmit} className="space-y-8">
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
                        defaultValue={searchParams
                          .get("description")
                          ?.toString()}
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
                        defaultValue={searchParams
                          .get("instructions")
                          ?.toString()}
                        name="instructions"
                        placeholder="What does it do? What it should behave like? What it should avoid doing?"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label>Knowledge</Label>
                      <Input
                        type="file"
                        name="file"
                        accept="application/pdf"
                        multiple
                      />
                    </div>
                    <SubmitButton />
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className={`${
          tabState === "preview" ? "flex" : "hidden"
        } md:w-1/2 justify-center border-l border-token-border-medium pt-4 md:flex grow`}
      >
        <div className="flex-grow pb-5">
          <div className="h-full">
            <div className="flex h-full w-full">
              <div className="flex grow flex-col">
                <div className="relative mb-2 flex-shrink-0">
                  <div className="flex justify-center py-1">
                    <div className="group flex items-center gap-2 text-lg font-medium">
                      <div className="icon-md"></div>
                      <p className="text-center text-lg font-medium hidden md:flex">
                        Preview
                      </p>
                    </div>
                  </div>
                </div>
                <ScrollArea>
                  <div className="relative grow px-2">
                    <div
                      role="presentation"
                      className="flex h-full flex-col px-4 justify-center"
                    >
                      <div className="flex-grow flex-1">
                        <Chat config={config} preview />
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
