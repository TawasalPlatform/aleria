import {
  CalendarCheck,
  ChevronRight,
  Database,
  File,
  Hammer,
  UserCheck2,
  UserPlus,
} from "lucide-react";
import Link from "next/link";

export { audio_transcript } from "./audio_transcript";
export { get_calendar_events, new_calendar_event } from "./calendar";
export { create_workspace } from "./create_workspace";
export { draft_email } from "./draft_email";
export { email } from "./email";
export { generate_chart } from "./generate_chart";
export { generate_image } from "./generate_image";
export { generate_video } from "./generate_video";
export { get_emails } from "./get_emails";
export { list_files } from "./list_files";
export { load_url } from "./load_url";
export { retrieve } from "./retrieve";
export { retrieve_by_pages } from "./retrieve_by_pages";
export { search } from "./search";
export { sql_query } from "./sql_query";
export { summary } from "./summary";
export { user_attachments } from "./user_attachments";
export { vision } from "./vision";
export { wolfram } from "./wolfram";
export { workspace_completed } from "./workspace_completed";

const eventClassName =
  "text-muted-foreground/50 bg-muted/30 w-max group max-w-[96vw] line-clamp-1 text-ellipsis md:max-w-[655px] flex gap-1 items-center align-middle rounded-3xl  px-3 py-2 text-sm";

export const dataroom_uploaded = ({ fileName }: { fileName: string }) => (
  <p className={eventClassName}>
    <File className="text-muted-foreground/50 mr-1 shrink-0" size={14} /> File{" "}
    {fileName} has been uploaded
  </p>
);

export const dataroom_summarized = ({ fileName }: { fileName: string }) => (
  <p className={eventClassName}>
    <File className="text-muted-foreground/50 mr-1 shrink-0" size={14} /> File{" "}
    {fileName} has been summarized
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
      <CalendarCheck
        className="text-muted-foreground/50 mr-1 shrink-0"
        size={14}
      />{" "}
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
    <UserCheck2 className="text-muted-foreground/50 mr-1 shrink-0" size={14} />{" "}
    User <span content="email=no px-1">{email}</span> joined {chatName}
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
    <UserPlus className="text-muted-foreground/50 mr-1 shrink-0" size={14} />{" "}
    User {email} joined team {team}
  </p>
);

export const workspace_plan = () => (
  <Hammer className="text-muted-foreground/50 mr-1 shrink-0" size={14} />
);

export const workspace_updated = () => (
  <Hammer className="text-muted-foreground/50 mr-1 shrink-0" size={14} />
);

export const sqlconnection_created = ({
  summary,
  chatId,
}: {
  summary: string;
  chatId: string;
}) => {
  return (
    <Link href={`/chats/${chatId}`} className={eventClassName}>
      <Database className="text-muted-foreground/50 mr-1 shrink-0" size={14} />{" "}
      Database connection created
      <ChevronRight
        className="text-primary hidden group-hover:block"
        size={20}
      />
    </Link>
  );
};
