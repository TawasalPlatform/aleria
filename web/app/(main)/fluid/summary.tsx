import { expandHistory, shrinkHistory } from "@/app/(main)/feed/actions";
import { MessageBox } from "@/app/(main)/workflows/[id]/message-box";
import { useTranslations } from "@/i18n/provider";
import logger from "@/lib/logger";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { LoaderOrTitle } from "./loader-or-title";

export function summary({
  content,
  userId,
  id,
}: {
  content: {
    content: string;
    isExpanded: boolean;
    messageIds: string[];
    noteId?: string;
  };
  userId: string;
  id: string;
}) {
  const t = useTranslations();
  const { messageIds, isExpanded, noteId } = content;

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

  const isLoading = !content.content;
  const loadingTitle = `summarizing ${messageIds?.length} messages...`;

  if (isLoading) {
    return <LoaderOrTitle loadingTitle={loadingTitle} isLoading={isLoading} />;
  }

  const className = "text-muted-foreground/40 hover:text-primary";

  return (
    <div className={cn("mb-4 text-balance sm:px-3", "md:w-8/12")}>
      <h4 className="text-muted-foreground dark:text-muted-foreground/50 font-cinzel min-w-full md:text-xl">
        <MessageBox content={content.content} />
      </h4>
      {noteId ? (
        <Link href={`/notes/${noteId}`} className={className}>
          {t.openThread}
        </Link>
      ) : isExpanded ? (
        <button className={className} onClick={handleShrink}>
          {t.format(t.shrinkMessages, { count: messageIds.length })}
        </button>
      ) : (
        <button className={className} onClick={handleExpand}>
          {t.format(t.expandMessages, { count: messageIds.length })}
        </button>
      )}
    </div>
  );
}
