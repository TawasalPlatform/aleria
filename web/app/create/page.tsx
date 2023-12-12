"use client";

import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Chat from "@/components/Chat";
import { useToast } from "@/components/ui/use-toast";
import MultiFileUpload from "@/components/ui/upload";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { nanoid } from "ai";
import { redirect } from "next/navigation";

import { createAgent } from "@/app/actions";

function Label({ children, ...props }: { children: React.ReactNode }) {
  return (
    <label className="font-bold" {...props}>
      {children}
    </label>
  );
}

export default function Create() {
  const [tabState, setTabState] = useState<string>("configure");
  const { toast } = useToast();

  async function onSubmit(formData: FormData) {
    const entries = formData.entries();

    let pairs = {
      id: nanoid(),
    } as { [key]: string };

    for (const [key, value] of entries) {
      pairs[key] = value;
    }

    await createAgent(pairs);

    toast({
      title: "Saved " + pairs.name,
    });

    redirect("/chat/" + pairs.id);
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
                      <Input name="name" placeholder="Name your AI" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label>Description</Label>
                      <Input
                        name="description"
                        placeholder="Add short description about what it does"
                      />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label>Instructions</Label>
                      <Textarea
                        name="instructions"
                        placeholder="What does it do? What it should behave like? What it should avoid doing?"
                      />
                    </div>

                    {/* <MultiFileUpload /> */}

                    <Button type="submit">Save</Button>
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
                <div className="relative grow overflow-auto px-2">
                  <div
                    role="presentation"
                    className="flex h-full flex-col px-4 justify-center"
                  >
                    <div className="flex-grow flex-1">
                      {/* <Chat config={agent} /> */}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
