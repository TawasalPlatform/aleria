import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { ChevronForward, FileIcon } from "@/lib/icons";
import { sortBy } from "lodash";
import { View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type Result = {
  name: string;
  path: string;
}[];

type Params = {
  pageNumber: string;
};

type Props = {
  content: {
    result?: Result;
    error?: string;
    params: Params;
  };
};

export const retrieve_by_pages = ({
  content: { result, error, params },
}: Props) => {
  const isLoading = !result && !error;
  const loadingTitle = `Retrieving page ${params.pageNumber}`;

  return (
    <View className="flex w-full max-w-[90vw]">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultIcon={ChevronForward}
        error={error}
      />

      {result && (
        <View className="flex w-full flex-col gap-2">
          {sortBy(result, (o) => o.name).map(({ name }) => (
            <Button
              key={name}
              variant="outline"
              className="flex w-full flex-row items-center justify-center rounded-2xl"
            >
              <FileIcon size={16} className="text-foreground shrink-0" />
              <Text className="ml-1 truncate text-center text-sm">{name}</Text>
            </Button>
          ))}
        </View>
      )}
    </View>
  );
};
