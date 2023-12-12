"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import Chat from "@/components/Chat";
import { useConfigs } from "@/store/configContext";
import { useToast } from "@/components/ui/use-toast";
import { v4 } from "uuid";
import { UploadForm } from "@/components/ui/upload";
import { MultiSelect } from "@/components/ui/multi-select";
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const configSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  description: z.string(),
  instructions: z.string(),
  starters: z.string().array(),
  knowledge: z.string().array(),
  id: z.string(),
});

export default function Create() {
  const { dispatch } = useConfigs();
  const { configs } = useConfigs();

  const { toast } = useToast();

  const [tabState, setTabState] = useState<string>("configure");

  const form = useForm<z.infer<typeof configSchema>>({
    resolver: zodResolver(configSchema),
    defaultValues: {
      name: "",
      description: "",
      instructions: "",
      starters: [""],
      knowledge: [""],
      id: v4(),
    },
  });

  function onSubmit(values: z.infer<typeof configSchema>) {
    console.log(values);
    dispatch({ type: "ADD_CONFIG", payload: values });
    toast({
      title: "Saved!",
    });
  }

  const agent = configs.find((cfg) => cfg.id === form.getValues("id"));

  return (
    <div className="flex flex-col md:flex-row w-full h-screen relative">
      <Tabs defaultValue="configure" className={`flex justify-center pt-4 md:hidden ${tabState === "preview" ? "bg-slate-100" : ""}`}>
        <TabsList>
          <TabsTrigger value="configure" onClick={()=> {setTabState("configure")}}>Configure</TabsTrigger>
          <TabsTrigger value="preview" onClick={()=> {setTabState("preview")}}>Preview</TabsTrigger>
        </TabsList>
      </Tabs>
      <section className={`${tabState === "preview" ? "hidden" : "flex"} md:flex md:bg-card w-full justify-center md:w-1/2`}>
        <div className="h-full grow overflow-hidden">
          <div className="flex h-full flex-col px-2 pt-2">
            <p className="w-full mx-auto text-center text-lg font-medium pt-2 hidden md:inline">
              Configure
            </p>
            <div className="grow overflow-hidden">
              <div className="flex h-full grow flex-col overflow-y-auto px-2 pt-5 text-sm">
                <div className="flex-grow flex-1">
                  <Form {...form}>
                    <form
                      onSubmit={form.handleSubmit(onSubmit)}
                      className="space-y-8"
                    >
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                              <Input placeholder="Name your AI" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Add short description about what it does"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="instructions"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Instructions</FormLabel>
                            <FormControl>
                              <Textarea
                                {...field}
                                placeholder="What does it do? What it should behave like? What it should avoid doing?"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="knowledge"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Knowledge</FormLabel>
                            <FormControl>
                              <MultiSelect
                                selected={field.value}
                                options={[
                                  {
                                    value: "next.js",
                                    label: "Next.js",
                                  },
                                  {
                                    value: "sveltekit",
                                    label: "SvelteKit",
                                  },
                                  {
                                    value: "nuxt.js",
                                    label: "Nuxt.js",
                                  },
                                  {
                                    value: "remix",
                                    label: "Remix",
                                  },
                                  {
                                    value: "astro",
                                    label: "Astro",
                                  },
                                  {
                                    value: "wordpress",
                                    label: "WordPress",
                                  },
                                  {
                                    value: "express.js",
                                    label: "Express.js",
                                  },
                                ]}
                                {...field}
                                className="sm:w-[510px]"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="id"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input {...field} className="hidden" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit">Save</Button>
                    </form>
                    <div className="mt-10">
                      <UploadForm />
                    </div>
                  </Form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        className={`${tabState === "preview" ? "flex" : "hidden"} md:w-1/2 justify-center border-l border-token-border-medium bg-slate-100 pt-4 md:flex grow`}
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
                      <Chat config={agent} />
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
