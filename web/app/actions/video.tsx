import { Loader2 } from "lucide-react";

export const prompt = `- Video generation:
  \`{function_name:"get_with_params",params:{url:'${process.env.NEXT_PUBLIC_API_URL}/generate_video',prompt:"prompt"}}\`
`;

export const VideoChunk = (props: {
  src?: string | undefined;
  error?: string | undefined;
}) => {
  if (!props.src) {
    return (
      <div className="flex items-center text-primary">
        <Loader2 size={16} className="animate-spin mr-1" />
        Generating video, hold tight for few mins...
      </div>
    );
  }

  if (props.error) {
    return <div>Error: {props.error}</div>;
  }

  return (
    <div className="w-full md:w-[500px]">
      <p className="px-2 py-1 text-xs rounded-t bg-primary text-primary-foreground">
        Video generated via video generation tool
      </p>
      <video autoPlay loop controls width="500" height="500">
        <source src={props.src} type="video/mp4" />
      </video>
    </div>
  );
};
