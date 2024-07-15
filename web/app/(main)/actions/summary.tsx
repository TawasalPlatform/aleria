import { expandHistory, shrinkHistory } from "@/app/(main)/feed/actions";
import logger from "@/lib/logger";
import { LoaderOrTitle } from "./loader-or-title";

export function Summary({
  result,
  userId,
  messageIds,
  isExpanded,
  id,
}: {
  result: string;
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

  const isLoading = !result;
  const loadingTitle = `Summarizing ${messageIds.length} messages...`;

  if (isLoading) {
    return <LoaderOrTitle loadingTitle={loadingTitle} isLoading={isLoading} />;
  }

  return (
    <div className="mx-auto mb-4 text-center md:w-8/12">
      <h4 className="prose dark:prose-invert font-cinzel min-w-full font-serif text-xl">
        {result}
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
