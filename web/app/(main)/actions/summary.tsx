import { expandHistory, shrinkHistory } from "@/app/(main)/feed/actions";
import logger from "@/lib/logger";
import { LoaderOrTitle } from "./loader-or-title";

export function Summary({
  content,
  userId,
  messageIds,
  isExpanded,
  id,
}: {
  content: string;
  userId: string;
  messageIds: string[];
  isExpanded: boolean;
  id: string | undefined;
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
  const loadingTitle = `Summarizing ${messageIds.length} messages...`;

  return (
    <div className="w-full py-4 text-center">
      {isLoading && <LoaderOrTitle loadingTitle={loadingTitle} />}
      <h4 className="prose dark:prose-invert min-w-full px-3 font-serif text-lg">
        {content}
      </h4>
      {isExpanded ? (
        <button
          className="text-muted-foreground/40 hover:text-primary ml-3 mt-1 text-xs"
          onClick={handleShrink}
        >
          shrink history of {messageIds.length} messages
        </button>
      ) : (
        <button
          className="text-muted-foreground/40 hover:text-primary ml-3 mt-1 text-xs"
          onClick={handleExpand}
        >
          expand history of {messageIds.length} messages
        </button>
      )}
    </div>
  );
}
