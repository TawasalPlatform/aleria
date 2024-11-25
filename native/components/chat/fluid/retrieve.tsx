"use client";

import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import _ from "lodash";
import { ChevronRight, FileIcon } from "lucide-react-native";
import { View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type Params = {
  query: string;
};

type Result = {
  files: {
    name: string;
    path: string;
    rawData: string | null;
  }[];
};

export const retrieve = ({
  content: { result, params, error },
}: {
  content: {
    result?: Result;
    params: Params;
    error?: any;
  };
}) => {
  const uniqueFiles = _.uniqBy(
    result?.files,
    (file) => `${file.name}-${file.path}`,
  );
  const isLoading = !result;
  const loadingTitle = `Retrieving files by query ${params?.query}`;
  const resultTitle = `Retrieved by query ${params?.query}:`;

  if (error) {
    return (
      <Text className="flex items-center font-semibold text-red-700">
        <ChevronRight size={20} />
        retrieval action returned error:
        {error?.message}
      </Text>
    );
  }

  return (
    <View className="flex max-w-[90vw] flex-col">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        resultIcon={ChevronRight}
      />

      {result?.files && (
        <View className="mx-1 flex flex-row flex-wrap">
          {uniqueFiles.map(({ name, path }, index) => (
            <View
              className="max-w-1/2 md:max-w-1/3 p-1"
              key={`${path}-${index}`}
            >
              <Button
                // title={name}
                variant="outline"
                // asChild
                className="flex flex-row"
              >
                <FileIcon size={16} className="shrink-0" />
                <Text className="truncate text-sm">{name}</Text>
              </Button>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};
