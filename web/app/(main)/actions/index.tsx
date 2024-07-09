import { File, Hammer } from "lucide-react";

export { Chart as generate_chart } from "./chart";
export { Email as send_email } from "./email";
export { ExecuteCode as execute_code } from "./execute-code";
export { ImageChunk as generate_image } from "./image";
export { LoadUrl as load_url } from "./load-url";
export { RetrieveDocs as retrieve } from "./retrieve";
export { SearchSource as search } from "./search-source";
export { Instructions as self_instructions } from "./self-instructions";
export { Grid as sql_query } from "./sql-query/grid";
export { Summary as summary } from "./summary";
export { VideoChunk as generate_video } from "./video";
export { WolframAlpha as wolfram } from "./wolfram";

const className =
  "text-muted-foreground/50 bg-muted/30 my-1 flex max-w-[650px] items-center rounded-3xl px-3 py-2 text-sm";

export const dataroom_uploaded = ({ fileName }: { fileName: string }) => (
  <p className={className}>
    <File className="text-muted-foreground/50 mr-1" size={14} /> File {fileName}{" "}
    has been uploaded
  </p>
);

export const dataroom_summarized = ({ fileName }: { fileName: string }) => (
  <p className={className}>
    <File className="text-muted-foreground/50 mr-1" size={14} /> File {fileName}{" "}
    has been summarized
  </p>
);

export const user_joined = ({
  email,
  agentName,
}: {
  email: string;
  agentName: string;
}) => (
  <p className={className}>
    <File className="text-muted-foreground/50 mr-1" size={14} /> User {email}{" "}
    joined agent {agentName}
  </p>
);

export const workspace_plan = () => (
  <Hammer className="text-muted-foreground/50 mr-1" size={14} />
);

export const workspace_updated = () => (
  <Hammer className="text-muted-foreground/50 mr-1" size={14} />
);
