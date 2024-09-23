import { File, Hammer, UserCheck2, UserPlus } from "lucide-react";

export {
  Calendar as get_calendar_events,
  CalendarEvent as new_calendar_event,
} from "./calendar";
export { Chart as generate_chart } from "./chart";
export { CreateWorkspace as create_workspace } from "./create_workspace";
export { DownloadFile as prepare_download } from "./download";
export { Email as draft_email } from "./email";
export { ExecuteCode as execute_code } from "./execute-code";
export { ImageChunk as generate_image } from "./image";
export { ListFiles as list_files } from "./list-files";
export { LoadUrl as load_url } from "./load-url";
export { RetrieveDocs as retrieve } from "./retrieve";
export { SearchSource as search } from "./search-source";
export { Grid as sql_query } from "./sql-query/grid";
export { Streaming as start_streaming } from "./stream";
export { Summary as summary } from "./summary";
export { UserAttachments as user_attachments } from "./user-attachments";
export { VideoChunk as generate_video } from "./video";
export { Vision as vision } from "./vision";
export { WolframAlpha as wolfram } from "./wolfram";
export { WorkspaceCompleted as workspace_completed } from "./workspace_completed";

const className =
  "text-muted-foreground/50 bg-muted/30 my-1 max-w-[655px] flex gap-1 items-center rounded-3xl px-3 py-2 text-sm";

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
  chatName,
}: {
  email: string;
  chatName: string;
}) => (
  <p className={className}>
    <UserCheck2 className="text-muted-foreground/50 mr-1" size={14} /> User{" "}
    <span content="email=no px-1">{email}</span> joined {chatName}
  </p>
);

export const new_member = ({
  email,
  team,
}: {
  email: string;
  team: string;
}) => (
  <p className={className}>
    <UserPlus className="text-muted-foreground/50 mr-1" size={14} /> User{" "}
    {email} joined team {team}
  </p>
);

export const workspace_plan = () => (
  <Hammer className="text-muted-foreground/50 mr-1" size={14} />
);

export const workspace_updated = () => (
  <Hammer className="text-muted-foreground/50 mr-1" size={14} />
);
