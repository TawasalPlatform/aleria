import { LoaderOrTitle } from "@/app/(main)/actions/loader-or-title";
import Image from "next/image";

type Params = {
  image_url: string;
};

interface Result {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Choice[];
  usage: Usage;
  requestId: string;
}

interface Choice {
  index: number;
  message: Message;
  logprobs: null;
  finish_reason: string;
  stop_reason: null;
}

interface Message {
  role: string;
  content: string;
  tool_calls: any[];
}

interface Usage {
  prompt_tokens: number;
  total_tokens: number;
  completion_tokens: number;
  prompt_logprobs: null;
}

export const Vision = ({ params }: { params: Params }) => {
  const { image_url } = params;

  const isLoading = !image_url;
  const loadingTitle = `Looking at image, wait for it...`;
  const resultTitle = ``;

  return isLoading ? (
    <LoaderOrTitle
      isLoading={isLoading}
      loadingTitle={loadingTitle}
      resultTitle={resultTitle}
    />
  ) : (
    <div className="flex items-center gap-2 px-1 pt-2">
      <div className="rounded-3xl">
        <Image
          className="rounded-xl"
          src={image_url}
          alt="requested_image"
          width={300}
          height={300}
        />
      </div>
    </div>
  );
};
