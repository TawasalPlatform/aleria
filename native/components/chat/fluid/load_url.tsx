import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import { Image, Linking, Pressable, View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type Params = {
  url: string;
};

type Result = {
  title: string;
  description?: string;
  content: string;
  error?: string;
};

export const load_url = ({
  content: { params, result },
}: {
  content: {
    params: Params;
    result: Result;
  };
}) => {
  try {
    const { hostname } = new URL(params.url);
    const domain = hostname.replace("www.", "");

    const isLoading = !result;
    const loadingTitle = `Loading content from ${domain}...`;

    return (
      <View className="flex max-w-[90vw] flex-col gap-1">
        <LoaderOrTitle
          isLoading={isLoading}
          loadingTitle={loadingTitle}
          error={result?.error}
        />
        {result && (
          <Pressable
            onPress={() => Linking.openURL(params.url)}
            key={params.url}
            className={cn(
              "hover:text-muted-foreground bg-muted/50 hover:bg-muted/40 flex cursor-pointer flex-col justify-between gap-2 rounded-3xl px-4 py-3",
            )}
          >
            {result.title && (
              <Text className="dark:text-primary line-clamp-1">
                {result.title}
              </Text>
            )}
            {result.description && (
              <Text className="text-sm">{result.description}</Text>
            )}

            <View className="mt-3 flex flex-row items-center gap-1">
              <Image
                source={{
                  uri: `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
                }}
                alt="source"
                width={18}
                height={18}
                className="rounded-full"
              />
              <Text className="text-muted-foreground overflow-x-hidden truncate text-xs">
                {domain}
              </Text>
            </View>
          </Pressable>
        )}
      </View>
    );
  } catch (e) {
    // logger.error("load-url error", { e });

    return null;
  }
};
