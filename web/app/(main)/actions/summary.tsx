import { expandHistory, shrinkHistory } from "@/app/(main)/feed/actions";
import { MessageBox } from "@/app/(main)/workspaces/[id]/message-box";
import logger from "@/lib/logger";
import { cn } from "@/lib/utils";
import { LoaderOrTitle } from "./loader-or-title";

export function Summary({
  content,
  userId,
  messageIds,
  isExpanded,
  id,
  noContainer,
}: {
  content: string;
  userId: string;
  messageIds: string[];
  isExpanded: boolean;
  id: string;
  noContainer?: boolean;
}) {
  const handleShrink = async () => {
    try {
      await shrinkHistory(userId, messageIds, id);
    } catch (e) {
      logger.error("shrink history error", { e });
    }
  };

  const handleExpand = async () => {
    try {
      await expandHistory(userId, messageIds, id);
    } catch (e) {
      logger.error("expand history error", { e });
    }
  };

  const isLoading = !content;
  const loadingTitle = `Summarizing ${messageIds?.length} messages...`;

  if (isLoading) {
    return <LoaderOrTitle loadingTitle={loadingTitle} isLoading={isLoading} />;
  }

  return (
    <div
      className={cn(
        "mx-auto mb-4 text-balance text-center",
        !noContainer && "md:w-8/12",
      )}
    >
      <h4 className="text-muted-foreground dark:text-muted-foreground/50 font-cinzel min-w-full md:text-lg">
        <MessageBox content={content} />
      </h4>
      {isExpanded ? (
        <button
          className="text-muted-foreground/40 hover:text-primary ml-3 text-xs"
          onClick={handleShrink}
        >
          shrink {messageIds.length} messages
        </button>
      ) : (
        <button
          className="text-muted-foreground/40 hover:text-primary ml-3 text-xs"
          onClick={handleExpand}
        >
          expand {messageIds.length} messages
        </button>
      )}
    </div>
  );
}
