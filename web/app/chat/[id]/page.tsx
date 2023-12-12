import { get } from "@/app/actions";
import Chat from "@/components/Chat";
import { Button } from "@/components/ui/button";
import { Trash2, X } from "lucide-react";
import { redirect } from "next/navigation";

export default async function ChatPage({ params }: { params: { id: string } }) {
  const agent = await get(params.id);

  function onDelete() {
    if (confirm("Do you really want to delete?")) {
      redirect("/");
    }
  }

  function onClear() {
    if (confirm("Do you really want to clear?")) {
      // TODO
    }
  }

  return (
    <div className="p-6 w-9/12 mx-auto">
      <div className="flex justify-between">
        <h1 className="text-3xl font-bold">{agent?.name}</h1>
        <div className="flex">
          {/* <Button
            size="sm"
            variant="outline"
            className="text-muted-foreground mr-2"
            onClick={onClear}
          >
            <X size={16} className="mr-1" />
            Clear Chat
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="text-muted-foreground"
            onClick={onDelete}
          >
            <Trash2 size={16} className="mr-1" />
            Delete Agent
          </Button> */}
        </div>
      </div>
      <p className="text-sm text-muted-foreground mt-4">
        {agent?.instructions}
      </p>

      <Chat config={agent} />
    </div>
  );
}
