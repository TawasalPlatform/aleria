import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { DocWithoutEmbedding } from "@aleria/db/types";
import { Link } from "expo-router";
import { groupBy } from "lodash";
import { Mail } from "lucide-react-native";
import React from "react";
import { Pressable, View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

interface Props {
  result: Awaited<DocWithoutEmbedding[]>;
  userId: string;
  chatId: string | null;
}

function groupEmailsByDate(emails: any[]) {
  return groupBy(emails, (email) => {
    return new Date(email?.createdAt ?? "").toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      weekday: "short",
    });
  });
}

function parseEmailName(emailString: string): string {
  const match = emailString.match(/^(.*?)</);
  return match && match[1].trim() ? match[1].trim() : "";
}

export const get_emails: React.FC<Props> = ({ result }) => {
  if (!result) {
    return;
  }
  const noEmails = result?.length === 0;
  const groupedEmails = groupEmailsByDate(result);
  const resultTitle = noEmails
    ? "no emails yet. connect your inbox!"
    : "our emails";
  const resultClassName = noEmails && "text-orange-500";

  return (
    <View className="flex w-full max-w-[90vw] flex-col gap-1 px-3">
      <View className="space-y-4">
        <LoaderOrTitle
          loadingTitle="Loading events"
          resultTitle={resultTitle}
          resultIcon={Mail}
          resultClassName={cn("mb-1", resultClassName)}
        />

        {Object.entries(groupedEmails).map(([date, emailsOnDate]) => (
          <View key={date}>
            <Text className="text-muted-foreground text-sm font-semibold">
              {date}
            </Text>
            <View className="space-y-1">
              {emailsOnDate.map((email, index: number) => (
                <View key={index} className="flex flex-col gap-2 rounded-3xl">
                  <Link
                    // TODO: uncomment it
                    // href={`/mail/${email?.emailId}`}
                    href="/"
                    asChild
                  >
                    <Pressable>
                      {() => (
                        <View
                          className={cn(
                            "flex flex-col items-start justify-between gap-2",
                          )}
                        >
                          <View className="flex w-full flex-row items-center justify-between gap-2">
                            <View className="flex-1 flex-row items-baseline gap-2">
                              <Text
                                className="min-w-fit max-w-full overflow-hidden text-ellipsis whitespace-nowrap"
                                numberOfLines={1}
                              >
                                {parseEmailName(email.from)}
                              </Text>

                              <Text
                                className="text-muted-foreground flex-1 text-xs"
                                numberOfLines={1}
                              >
                                {email.snippet.slice(0, 80)}
                              </Text>
                            </View>

                            {/* Раскомментируйте для отображения вложений и времени
                            <View className="flex-row items-center gap-1">
                              {email.attachments.length > 0 && (
                                <Paperclip size={16} className="text-muted-foreground" />
                              )}
                              <Text className="text-muted-foreground text-xs min-w-fit">
                                {formatDistanceToNow(+email.date, {
                                  addSuffix: true,
                                })}
                              </Text>
                            </View>
                            */}
                          </View>
                        </View>
                      )}
                    </Pressable>
                  </Link>
                </View>
              ))}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};
