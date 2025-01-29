import { Text } from "@/components/ui/text";
import { useTranslations } from "@/lib/i18n/provider";
import { ChevronForward } from "@/lib/icons";
import { memo } from "react";
import {
  FlatList,
  Image,
  Linking,
  Pressable,
  ScrollView,
  View,
} from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type Params = {
  query?: string;
};

type Result = {
  error?: string;
  organic?: Source[];
  news_results?: NewsResult[];
};

interface Source {
  title: string;
  link: string;
  snippet: string;
}

type NewsResult = {
  title: string;
  link: string;
  source: string;
  snippet: string;
  date: string;
  thumbnail: string;
};

export function TopStories({ news }: { news: NewsResult[] }) {
  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className="-mr-0 flex w-full gap-2"
        nestedScrollEnabled
        contentContainerStyle={{ gap: 8 }}
      >
        {news?.map((story) => {
          return (
            <Pressable
              key={story?.link}
              onPress={() => Linking.openURL(story.link)}
              // replace to basis
              style={{ width: 300 }}
            >
              <View className="bg-ai-message flex flex-row items-center gap-2 rounded-3xl px-3 py-2">
                {story?.thumbnail && story?.title && (
                  <Image
                    source={{ uri: story.thumbnail }}
                    alt={story.title}
                    className="h-24 w-24 grow-0 rounded-2xl"
                  />
                )}
                <View className="flex flex-1 flex-col justify-between py-2 pe-2">
                  <Text
                    className="dark:text-primary mb-1 text-lg"
                    numberOfLines={2}
                  >
                    {story?.title}
                  </Text>
                  <Text className="text-muted-foreground/50 flex gap-1 text-base">
                    {story?.date}
                  </Text>
                </View>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

export const search = memo(
  ({
    content: { params, result },
  }: {
    content: { params: Params; result: Result };
  }) => {
    const t = useTranslations();
    const { query } = params;
    const { error, organic: sources, news_results: newsResult } = result || {};

    if (error) {
      return (
        <Text className="flex items-center font-semibold text-red-700">
          <ChevronForward size={20} className="me-1" /> {t.error}
        </Text>
      );
    }

    const isLoading = !(sources || newsResult);
    const loadingTitle = t.format(t.searchLoadingTitle, { query });

    const renderItem = ({ item: source }: { item: Source }) => {
      const domain = new URL(source.link).hostname;

      return (
        <Pressable
          onPress={() => Linking.openURL(source.link)}
          className="flex-1"
        >
          <View className="bg-muted/50 flex flex-1 flex-col justify-between gap-2 rounded-lg px-4 py-3">
            <Text className="dark:text-primary mb-1" numberOfLines={1}>
              {source.title}
            </Text>

            <View className="flex flex-row items-center gap-1">
              <Image
                source={{
                  uri: `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
                }}
                alt="source"
                width={18}
                height={18}
                className="rounded-sm"
              />
              <Text className="text-muted-foreground overflow-x-hidden truncate text-xs">
                {domain.replace("www.", "")}{" "}
              </Text>
            </View>
          </View>
        </Pressable>
      );
    };

    return (
      <View>
        <LoaderOrTitle isLoading={isLoading} loadingTitle={loadingTitle} />

        {newsResult ? (
          <TopStories news={newsResult} />
        ) : (
          <View className="">
            {sources && (
              <FlatList
                data={sources.slice(0, 6)}
                renderItem={renderItem}
                numColumns={2}
                keyExtractor={(item, index) => `${item.title}-${index}`}
                showsVerticalScrollIndicator={false}
                scrollEnabled={false}
                columnWrapperStyle={{
                  gap: 8,
                  width: "100%",
                }}
                contentContainerStyle={{
                  gap: 8,
                  width: "100%",
                }}
              />
            )}
          </View>
        )}
      </View>
    );
  },
);

search.displayName = "SearchSource";
