import { FunctionSquare } from "lucide-react-native";
import { View } from "react-native";
import { LoaderOrTitle } from "./loader-or-title";

type Params = {
  query: string;
};

type Result = string;

type Error = string;

export const wolfram = ({
  content: { params, result, error },
}: {
  content: {
    params: Params;
    result?: Result;
    error?: Error;
  };
}) => {
  const isLoading = !result && !error;
  const loadingTitle = `asking WolframAlpha for "${params?.query}"`;
  const resultTitle = `used WolframAlpha for "${params?.query}"`;

  return (
    <View className="flex max-w-[90vw] flex-col gap-2 px-3">
      <LoaderOrTitle
        isLoading={isLoading}
        loadingTitle={loadingTitle}
        resultTitle={resultTitle}
        error={error}
        resultIcon={FunctionSquare}
      />
    </View>
  );
};
