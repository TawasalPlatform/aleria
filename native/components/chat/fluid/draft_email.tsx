import { Check, ChevronRight } from "lucide-react-native";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Text } from "@/components/ui/text";
import { useTranslations } from "@/lib/i18n/provider";
import { ActivityIndicator, View } from "react-native";
import Markdown from "react-native-markdown-display";
import { rules } from "../markdown";

type Result = {
  message: string;
  isSent: boolean;
  toEmail: string;
  subject: string;
  bodyMarkdown: string;
} & {
  error?: any;
};

const DraftEmail = ({
  content: { result, error, userId, id, chatId },
}: {
  content: {
    result?: Result;
    error?: any;
    userId: string;
    id: string;
    chatId: string | null;
  };
}) => {
  const t = useTranslations();

  return (
    <View className="border-border flex max-w-[90vw] flex-1 flex-col rounded-3xl border">
      <View className="flex flex-row items-center p-4">
        <View className="flex flex-row items-center gap-2">
          <Avatar alt={result?.toEmail || ""}>
            <AvatarImage source={{ uri: result?.toEmail }} />
            <AvatarFallback>
              <Text className="text-sm">
                {result?.toEmail
                  ?.split(" ")
                  .map((chunk: string) => chunk[0])
                  .join("")}
              </Text>
            </AvatarFallback>
          </Avatar>
          <View className="flex flex-row gap-1">
            <Text className="flex items-center gap-2 font-semibold">
              {result?.subject}
            </Text>
            <Text className="line-clamp-1 text-xs">
              <Text className="text-xs font-medium">{t.actions.email.to}</Text>
              {result?.toEmail}
            </Text>
          </View>
        </View>
        <View className="text-muted-foreground ms-auto text-right">
          <Text className="text-xs">
            {!result && <ActivityIndicator color="#11181C" />}
            {result && !result?.isSent ? (
              <Button
                size="sm"
                // onPress={() =>
                //   sendEmail(
                //     userId,
                //     id,
                //     chatId,
                //     result.toEmail,
                //     result.subject,
                //     result.bodyMarkdown,
                //   )
                // }
              >
                <Text>{t.actions.email.sendButton}</Text>
              </Button>
            ) : (
              <Check size={20} className="text-primary" />
            )}
          </Text>
        </View>
      </View>
      <Separator />
      <View className="flex-1 p-4 text-sm">
        <Markdown rules={rules}>{result?.bodyMarkdown}</Markdown>
      </View>

      {error && (
        <Text className="flex items-center font-semibold text-red-700">
          <ChevronRight size={20} />
          {t.format(t.actions.email.error, { error: error?.message })}
        </Text>
      )}
    </View>
  );
};

export const draft_email = DraftEmail;
