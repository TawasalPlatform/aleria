import { AgCharts as AgChartsEnterprise } from "ag-charts-enterprise";
import {
  CalendarCheck,
  ChevronRight,
  Database,
  File,
  Hammer,
  UserCheck2,
  UserPlus2,
  Users2,
  UserX2,
} from "lucide-react";
import Link from "next/link";
import { key } from "./chart-utils";

export { audio_transcript } from "./audio_transcript";
export { get_calendar_events, new_calendar_event } from "./calendar";
export { context_overload } from "./context_overload";
export { create_workflow } from "./create_workflow";
export { csv_converted } from "./csv_converted";
export { csv_error } from "./csv_error";
export { csv_uploaded } from "./csv_uploaded";
export { draft_email } from "./draft_email";
export { email } from "./email";
export { generate_area_chart } from "./generate_area_chart";
export { generate_bar_chart } from "./generate_bar_chart";
export { generate_bubble_chart } from "./generate_bubble_chart";
export { generate_chart } from "./generate_chart";
export { generate_image } from "./generate_image";
export { generate_line_chart } from "./generate_line_chart";
export { generate_pie_chart } from "./generate_pie_chart";
export { generate_radarArea_chart } from "./generate_radarArea_chart";
export { generate_sankey_chart } from "./generate_sankey_chart";
export { generate_scatter_chart } from "./generate_scatter_chart";
export { generate_video } from "./generate_video";
export { generate_waterfall_chart } from "./generate_waterfall_chart";
export { get_emails } from "./get_emails";
export { list_files } from "./list_files";
export { load_url } from "./load_url";
export { retrieve } from "./retrieve";
export { retrieve_by_pages } from "./retrieve_by_pages";
export { search } from "./search";
export { sql_query } from "./sql_query";
export { summary } from "./summary";
export { vision } from "./vision";
export { wolfram } from "./wolfram";
export { workflow_completed } from "./workflow_completed";
export { xlsx_error } from "./xlsx_error";

AgChartsEnterprise.setLicenseKey(key);

const eventClassName =
  "text-muted-foreground/50 bg-muted/30 w-max hover:text-primary group max-w-[96vw] line-clamp-1 text-ellipsis md:max-w-[655px] inline-flex gap-1 items-center align-middle rounded-3xl px-3 py-2";

export const dataroom_uploaded = ({ fileName }: { fileName: string }) => (
  <p className={eventClassName}>
    <File
      className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
      size={14}
    />{" "}
    file {fileName} has been uploaded
  </p>
);

export const dataroom_summarized = ({ fileName }: { fileName: string }) => (
  <p className={eventClassName}>
    <File
      className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
      size={14}
    />{" "}
    file {fileName} has been summarized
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
        className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
        size={14}
      />{" "}
      meeting {title} has been summarized
      <ChevronRight
        className="text-primary hidden group-hover:block"
        size={20}
      />
    </Link>
  );
};

export const collab_add = ({
  chatName,
  chatId,
}: {
  email: string;
  chatName: string;
  chatId: string;
}) => (
  <Link href={`/chats/${chatId}`} className={eventClassName}>
    <UserPlus2
      className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
      size={14}
    />{" "}
    you were added to <span className="line-clamp-1">{chatName}</span>
    <ChevronRight className="text-primary hidden group-hover:block" size={20} />
  </Link>
);

export const collab_kick = ({
  chatName,
}: {
  email: string;
  chatName: string;
  chatId: string;
}) => (
  <p className={eventClassName}>
    <UserX2
      className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
      size={14}
    />{" "}
    you have been kicked from <span className="line-clamp-1">{chatName}</span>
  </p>
);

export const user_joined = ({
  email,
  chatName,
  chatId,
}: {
  email: string;
  chatName: string;
  chatId: string;
}) => (
  <Link href={`/chats/${chatId}`} className={eventClassName}>
    <UserCheck2
      className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
      size={14}
    />{" "}
    user <span content="email=no px-1">{email}</span> joined{" "}
    <span className="line-clamp-1">{chatName}</span>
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
  <Link href={`/teams`} className={eventClassName}>
    <Users2
      className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
      size={14}
    />{" "}
    user {email} joined team {team}
    <ChevronRight className="text-primary hidden group-hover:block" size={20} />
  </Link>
);

export const workflow_plan = () => (
  <Hammer
    className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
    size={14}
  />
);

export const workflow_updated = () => (
  <Hammer
    className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
    size={14}
  />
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
      <Database
        className="group-hover:text-primary text-muted-foreground/50 mr-1 shrink-0"
        size={14}
      />{" "}
      database connection created
      <ChevronRight
        className="text-primary hidden group-hover:block"
        size={20}
      />
    </Link>
  );
};
