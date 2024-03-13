import { updateAgent } from "@/app/actions";
import { redirect } from "next/navigation";
import EditAgentForm from "@/app/agents/[id]/edit/EditAgentForm";
import { Chat } from "@/components/Chat/Chat";
import { Agent } from "@/types/common";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";

export const EditAgent = ({ agent }: { agent: Agent }) => {
  const { id } = agent || {};

  async function onSubmit(formData: FormData) {
    "use server";

    const name = formData.get("name");
    const instructions = formData.get("instructions");
    const description = formData.get("description");
    const actions_prompt = formData.get("actions_prompt");
    try {
      await updateAgent(id, {
        ...agent,
        name: name as string,
        instructions: instructions as string,
        description: description as string,
        actions_prompt: actions_prompt as string,
      });
    } catch (err) {
      console.log("error while creating agent");
      throw err;
    }
    redirect(`/chat/${id}`);
  }

  return (
    <div className="flex flex-col md:flex-row w-full">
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
        className={`flex-col grow md:flex pwa:h-screen h-dvh overflow-scroll border-l w-max md:w-1/2 items-center`}
      >
        <Chat
          agent={agent}
          preview
          prompt_generation
          header={
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <h1
                    className="text-lg font-semibold text-muted-foreground flex align-middle items-center md:text-nowrap mt-3">
                    <Info className="mr-1" size={22} />{" "}
                    Generate prompt with custom actions
                  </h1>
                </TooltipTrigger>
                <TooltipContent side="bottom" avoidCollisions>
                  Be explicit and describe actions clearly.
                  <ul className="list-disc py-2 pl-4 flex-col gap-1">
                    Example:
                    <li>Method: GET</li>
                    <li>Url: 'https://my-custom-url'</li>
                    <li>Headers: 'header1': 'header1'</li>
                    <li>Params: 'param1': 'param1'</li>
                    <li>Body: 'param1': 'param1'</li>
                  </ul>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          }
        />
      </section>
    </div>
  );
}