import { Alert, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { Message } from "ai";

interface ChatHeader {
  instructions: string | undefined;
  messages: Message[];
  preview: boolean | undefined;
}

export default function ChatHeader({
  instructions,
  messages,
  preview,
}: ChatHeader) {
  return (
    <>
      {instructions && (
        <p className="text-sm text-muted-foreground mt-4 whitespace-pre-wrap">
          {instructions}
        </p>
      )}
      {messages.length > 0 && preview && (
        <Alert className="flex mt-2 gap-2 max-w-fit" variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="p-0 m-0">
            Knowledge files can be used after saving. Don't forget to save.
          </AlertTitle>
        </Alert>
      )}
    </>
  );
}
