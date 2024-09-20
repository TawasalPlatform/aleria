import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import { AlertCircle } from "lucide-react";

type Params = {
  image_url: string;
};

type Result =
  | {
      content: string;
    }
  | {
      error: string;
    };

export const Vision = ({
  params,
  result,
}: {
  params: Params;
  result?: Result;
}) => {
  const isLoading = !result;
  const loadingTitle = `Looking at image...`;
  const resultTitle = "vision ai is experimental, check response by yourself";

  return (
    <LoaderOrTitle
      isLoading={isLoading}
      loadingTitle={loadingTitle}
      resultTitle={resultTitle}
      resultIcon={AlertCircle}
      resultClassName="text-orange-500"
    />
  );
};
