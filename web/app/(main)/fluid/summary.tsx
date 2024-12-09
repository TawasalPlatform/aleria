import { expandHistory, shrinkHistory } from "@/app/(main)/feed/actions";
import { MessageBox } from "@/app/(main)/workspaces/[id]/message-box";
import { useTranslations } from "@/i18n/provider";
import logger from "@/lib/logger";
import { cn } from "@/lib/utils";
import { LoaderOrTitle } from "./loader-or-title";

export function summary({
  content,
  userId,
  id,
  noContainer,
}: {
  content: {
    content: string;
    isExpanded: boolean;
    messageIds: string[];
  };
  userId: string;
  id: string;
  noContainer?: boolean;
}) {
  const t = useTranslations();
  const { messageIds, isExpanded } = content;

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
      <h4 className="text-muted-foreground dark:text-muted-foreground/50 font-cinzel min-w-full md:text-xl">
        <MessageBox content={content.content} />
      </h4>
      {isExpanded ? (
        <button
          className="text-muted-foreground/40 hover:text-primary ml-3 text-xs"
          onClick={handleShrink}
        >
          {t.format(t.shrinkMessages, { count: messageIds.length })}
        </button>
      ) : (
        <button
          className="text-muted-foreground/40 hover:text-primary ml-3 text-xs"
          onClick={handleExpand}
        >
          {t.format(t.expandMessages, { count: messageIds.length })}
        </button>
      )}
    </div>
  );
}
