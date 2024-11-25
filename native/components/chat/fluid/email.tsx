import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Text } from "@/components/ui/text";
import { View } from "react-native";
import Markdown from "react-native-markdown-display";
import { rules } from "../markdown";

export const email = ({ chatId, content }: any) => {
  return (
    <Accordion
      type="single"
      collapsible
      className="m-0 flex min-w-[665px] max-w-[665px] flex-col gap-1 px-3 py-0 transition-all"
    >
      <AccordionItem value={chatId} className="m-0 border-0 p-0">
        <AccordionTrigger className="gap-2 p-0 text-left font-normal hover:no-underline">
          <View>
            <View className="mb-1">
              <Text className="font-semibold">{content.subject}</Text>
              <Text className="text-muted-foreground text-base">
                {content.from}
              </Text>
              <Text className="text-muted-foreground text-xs">
                {/* {formatDistanceToNow(content.createdAt, { addSuffix: true })} */}
              </Text>
            </View>
            <View className="text-muted-foreground line-clamp-2 text-xs">
              <Markdown rules={rules}>{content.snippet}</Markdown>
            </View>
            {/* {email.attachments.length > 0 && (
                <View className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                  {email.attachments.map((attachment, index) => (
                    <View key={index} className="flex items-center gap-1">
                      <Paperclip className="h-4 w-4" />
                      <span>{attachment?.name}</span>
                    </View>
                  ))}
                </View>
              )} */}
          </View>
        </AccordionTrigger>
        <AccordionContent className="py-2">
          <Markdown rules={rules}>{content.body}</Markdown>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
