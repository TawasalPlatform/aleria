import { Button } from "@/components/ui/button";
import { RefreshCcw, Trash2, X } from "lucide-react";
import { ChatRequestOptions, Message } from "ai";

interface ChatActions {
  error: Error | undefined
  isLoading: boolean
  reload: (chatRequestOptions?: ChatRequestOptions) => Promise<string | null | undefined>
  messages: Message[]
  onClear: () => void
  onDelete: () => void
  preview: boolean | undefined
}

export default function ChatActions(props: ChatActions) {
  const { error, reload, messages, preview, isLoading, onClear, onDelete } = props
  return (
    <div>
      {error && (
        <Button
          disabled={isLoading}
          size="sm"
          variant="outline"
          className="text-muted-foreground mr-2"
          onClick={() => reload()}
        >
          <RefreshCcw size={16} className="mr-1" />
          Reload
        </Button>
      )}
      {messages.length > 0 && (
        <Button
          disabled={isLoading}
          size="sm"
          variant="ghost"
          className="text-muted-foreground mr-2"
          onClick={onClear}
        >
          <X size={16} className="mr-1" />
          Clear Chat
        </Button>
      )}
      {!preview && (
        <Button
          disabled={isLoading}
          size="sm"
          variant="ghost"
          className="text-muted-foreground"
          onClick={onDelete}
        >
          <Trash2 size={16} className="mr-1" />
          Delete Agent
        </Button>
      )}
    </div>
  )
}
