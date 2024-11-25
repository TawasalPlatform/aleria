import { Text } from "@/components/ui/text";
import { ChevronRight } from "lucide-react-native";
import { View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type Result = { name: string; path: string; kind: string }[];

export const list_files = ({
  content: { result, error },
  feed,
}: {
  content: {
    result?: Result;
    error?: string;
  };
  feed?: boolean | undefined;
}) => {
  if (error) {
    return (
      <View className="flex flex-row items-center">
        <ChevronRight size={20} color={"#b91c1c"} />
        <Text className="font-semibold text-red-700">
          Error fetching files list: {error}
        </Text>
      </View>
    );
  }

  if (result?.length === 0 && feed) {
    return (
      <View className="flex flex-row items-center">
        <Text className="font-semibold">
          <ChevronRight size={20} /> There are no uploaded files:
        </Text>
      </View>
    );
  }

  const isLoading = !result;
  const loadingTitle = `Retrieving files list..`;

  return (
    <View className="flex w-full max-w-[90vw] flex-col gap-2">
      <LoaderOrTitle isLoading={isLoading} loadingTitle={loadingTitle} />

      {/* {result &&
        transformToHierarchy(result).map((node, index) => (
          <SourceItem
            key={index}
            node={node}
            chatId={"wDrziHe"}
            userId={"52e7f18c-cc96-4394-9531-3fcffca8a402"}
          />
        ))} */}
    </View>
  );
};
