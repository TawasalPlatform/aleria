import { ChevronRight } from "lucide-react";
import { createAgent } from "@/app/actions";
import { nanoid } from "ai";
import { redirect } from "next/navigation";

export function CreateAgentBtn() {
  const handleCreate = async () => {
    "use server";

    try {
      const id = nanoid();

      await createAgent(id);
      redirect(`/chat/${id}`);
    } catch (err) {
      console.log(err);

      throw err;
    }
  };

  return (
    <form action={handleCreate}>
      <button className="px-4 mb-2 mt-3 flex justify-between group cursor-pointer">
        <div className="flex gap-1 font-semibold items-center">
          Create agent
          <ChevronRight
            size={20}
            className="group-hover:translate-x-1 transition-transform"
          />
        </div>
      </button>
    </form>
  );
}
