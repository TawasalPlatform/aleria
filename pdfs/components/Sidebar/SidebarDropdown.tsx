"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import _ from "lodash";
import { Button } from "@/components/ui/button";
import { Moon, Settings, Sun, PersonStandingIcon, X } from "lucide-react";
import { SignOutButton } from "@/components/Sidebar/SignOutButton";
import React, { useState } from "react";
import { useTheme } from "next-themes";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTrigger
} from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { UploadChatKnowledge } from "@/components/upload-chat-knowledge";
import { nanoid } from "ai";
import { create } from "@/app/actions";
import { toast } from "sonner";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Agent } from "@/types/common";
import { useDebouncedCallback } from "use-debounce";
import { SubmitButton } from "@/components/SubmitButton";

export const SidebarDropdown = () => {
  const { setTheme } = useTheme();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { replace } = useRouter();

  const initialAgent: Agent = {
    name: searchParams.get("name") || "",
    description: searchParams.get("description") || "",
    instructions: searchParams.get("instructions") || "",
    id: nanoid(),
    knowledge: [],
    history: []
  };

  const [isFilesLoading, setIsFilesLoading] = useState(false);
  const [tabState, setTabState] = useState<string>("configure");
  const [agent, setAgent] = useState<Agent>(initialAgent);
  const [open, setOpen] = useState<boolean>(false)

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
    300
  );

  const handleDeleteFile = (fileName: string) => {
    const updatedKnowledge = agent.knowledge.filter(
      (file) => file.name != fileName
    );
    setAgent((prevAgent) => ({
      ...prevAgent,
      knowledge: updatedKnowledge
    }));
  };

  async function onSubmit(formData: FormData) {
    const id = nanoid();
    try {
      await create(id, formData, agent.knowledge);
      toast("Saved " + formData.get("name"));
      setOpen(false);
    } catch (err) {
      console.log("error while creating agent");
      throw err;
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild className="w-[60px]">
        <Button variant="outline">
          <Settings size={18} className="mr-1" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <>
              <Sun size={16} className="block dark:hidden mr-1" />
              <Moon size={16} className="hidden dark:block mr-1" />
              Toggle theme
            </>
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuItem onClick={() => setTheme("light")}>
              Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              Dark
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("system")}>
              System
            </DropdownMenuItem>
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuItem>
          <SignOutButton />
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={e => e.preventDefault()}>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger className="flex items-center">
              <PersonStandingIcon size={16} className="mr-1" />
              Create agent
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <form className="space-y-4" action={onSubmit}>
                  <div className="flex flex-col gap-2">
                    <Label>Name</Label>
                    <Input
                      name="name"
                      placeholder="Name your AI"
                    />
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
                      placeholder="What does it do? What it should behave like? What it should avoid doing? Better to start with You are..."
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label>Knowledge</Label>
                    <UploadChatKnowledge
                      isLoading={isFilesLoading}
                      setIsLoading={setIsFilesLoading}
                      setAgent={setAgent}
                      agent={agent}
                    />

                    {_.uniqBy(agent.knowledge, "name").map((item) => (
                      <span
                        className="text-xs p-1 py-2 border rounded inline-flex text-muted-foreground items-center whitespace-nowrap"
                        key={item.doc_id}
                      >
                        <File size={16} className="mr-1" />
                        {item.name}
                        <X size={16} className="mr-1" onClick={() => handleDeleteFile(item.name)} />
                      </span>
                    ))}
                  </div>
                  <SubmitButton isFilesLoading={isFilesLoading} />
                </form>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
