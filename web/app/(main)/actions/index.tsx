import {
  CalendarCheck,
  ChevronRight,
  File,
  Hammer,
  UserCheck2,
  UserPlus,
} from "lucide-react";
import Link from "next/link";

export {
  GetCalendarEvents as get_calendar_events,
  CalendarEvent as new_calendar_event,
} from "./calendar";
export { Chart as generate_chart } from "./chart";
export { CreateWorkspace as create_workspace } from "./create_workspace";
export { Email as draft_email } from "./email";
export { ExecuteCode as execute_code } from "./execute-code";
export { ImageChunk as generate_image } from "./image";
export { ListFiles as list_files } from "./list-files";
export { LoadUrl as load_url } from "./load-url";
export { RetrieveDocs as retrieve } from "./retrieve";
export { retrieve_by_page } from "./retrieve_by_page";
export { SearchSource as search } from "./search-source";
export { Grid as sql_query } from "./sql-query/grid";
export { Summary as summary } from "./summary";
export { UserAttachments as user_attachments } from "./user-attachments";
export { VideoChunk as generate_video } from "./video";
export { Vision as vision } from "./vision";
export { WolframAlpha as wolfram } from "./wolfram";
export { WorkspaceCompleted as workspace_completed } from "./workspace_completed";

const eventClassName =
  "text-muted-foreground/50 bg-muted/30 group max-w-[655px] flex gap-1 items-center align-middle rounded-3xl px-3 py-2 text-sm";

export const dataroom_uploaded = ({ fileName }: { fileName: string }) => (
  <p className={eventClassName}>
    <File className="text-muted-foreground/50 mr-1" size={14} /> File {fileName}{" "}
    has been uploaded
  </p>
);

export const dataroom_summarized = ({ fileName }: { fileName: string }) => (
  <p className={eventClassName}>
    <File className="text-muted-foreground/50 mr-1" size={14} /> File {fileName}{" "}
    has been summarized
  </p>
);

export const meeting_summary = ({
  title,
  id,
}: {
  title: string;
  id: string;
}) => {
  return (
    <Link href={`/calendar/${id}`} className={eventClassName}>
      <CalendarCheck className="text-muted-foreground/50 mr-1" size={14} />{" "}
      Meeting {title} has been summarized
      <ChevronRight
        className="text-primary hidden group-hover:block"
        size={20}
      />
    </Link>
  );
};

export const user_joined = ({
  email,
  chatName,
  chatId,
}: {
  email: string;
  chatName: string;
  chatId?: string;
}) => (
  <Link href={`/chats/${chatId}`} className={eventClassName}>
    <UserCheck2 className="text-muted-foreground/50 mr-1" size={14} /> User{" "}
    <span content="email=no px-1">{email}</span> joined {chatName}
    <ChevronRight className="text-primary hidden group-hover:block" size={20} />
  </Link>
);

export const new_member = ({
  email,
  team,
}: {
  email: string;
  team: string;
}) => (
  <p className={eventClassName}>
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
