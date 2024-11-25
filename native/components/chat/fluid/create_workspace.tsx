import { Text } from "@/components/ui/text";
import { Link } from "expo-router";
import { View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type Params = {
  prompt: string;
};

type Result = {
  message: string;
  title?: string;
  id: string;
};

type Error = string;

export const create_workspace = ({
  content: { params, result, error },
}: {
  content: {
    params: Params;
    result: Result;
    error: Error;
  };
}) => {
  const isLoading = !result;
  const loadingTitle = `Creating workspace...`;
  const resultTitle = (
    <Text className="text-muted-foreground">
      Workspace "
      <Link href={`/workspaces/${result?.id}`}>
        <Text className="text-muted-foreground">{result?.title}</Text>
      </Link>
      " created
    </Text>
  );

  return (
    <View className="flex w-full max-w-[90vw] flex-col gap-1 px-3">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        resultClassName="text-muted-foreground"
        error={error}
        resultIcon={null}
      />
    </View>
  );
};
