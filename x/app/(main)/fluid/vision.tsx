import { LoaderOrTitle } from "@/app/(main)/fluid/loader-or-title";
import { AlertCircle } from "lucide-react";

type Params = {
  image_url: string;
};

type Result = string;

type Error = string;

export const vision = ({
  content: { params, result, error },
}: {
  content: {
    params: Params;
    result?: Result;
    error?: Error;
  };
}) => {
  const isLoading = !result && !error;
  const loadingTitle = `Looking at image...`;
  const resultTitle = "vision ai is experimental, check response by yourself";

  return (
    <LoaderOrTitle
      isLoading={isLoading}
      loadingTitle={loadingTitle}
      resultTitle={resultTitle}
      resultIcon={AlertCircle}
      error={error}
      resultClassName="text-orange-500"
    />
  );
};
