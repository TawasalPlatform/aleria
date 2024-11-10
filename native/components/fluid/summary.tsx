import { Text } from "@/components/ui/text";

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
  userId?: string;
  id?: string;
  noContainer?: boolean;
}) {
  // const { messageIds, isExpanded } = content;

  // const handleShrink = async () => {
  //   try {
  //     await shrinkHistory(userId, messageIds, id);
  //   } catch (e) {
  //     logger.error("shrink history error", { e });
  //   }
  // };

  // const handleExpand = async () => {
  //   try {
  //     await expandHistory(userId, messageIds, id);
  //   } catch (e) {
  //     logger.error("expand history error", { e });
  //   }
  // };

  // const isLoading = !content;
  // const loadingTitle = `Summarizing ${messageIds?.length} messages...`;

  // if (isLoading) {
  //   return <LoaderOrTitle loadingTitle={loadingTitle} isLoading={isLoading} />;
  // }

  return (
    <Text className="text-muted-foreground dark:text-muted-foreground/50 font-cinzel mx-auto mb-4 min-w-full text-balance px-2 text-center text-xl">
      {content.content}
    </Text>
  );

  {
    /* {isExpanded ? (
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
  )} */
  }
}
