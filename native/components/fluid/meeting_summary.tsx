import { Text } from "@/components/ui/text";

const eventClassName =
  "text-muted-foreground/50 mb-2 bg-muted/30 mx-2 group line-clamp-1 text-ellipsis md:max-w-[655px] flex gap-1 items-center align-middle rounded-3xl px-3 py-2 text-sm";

export function meeting_summary({
  content: { title, id },
}: {
  content: {
    title: string;
    id: string;
  };
}) {
  return (
    <Text className={eventClassName}>Meeting {title} has been summarized</Text>
  );
}
