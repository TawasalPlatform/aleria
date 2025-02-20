import { Text } from "@/components/ui/text";
import {
  ChevronForward,
  Database,
  File,
  Hammer,
  UserCheck2,
  UserPlus,
} from "@/lib/icons";
import { useSettings } from "@/lib/settings-provider";
import { ChatKind } from "@aleria/db";
import { ComponentType } from "react";
import { View } from "react-native";
import { app_notifications_permission } from "./app_notifications_permission";
import { audio_transcript } from "./audio_transcript";
import { get_calendar_events, new_calendar_event } from "./calendar";
import { create_workspace } from "./create_workspace";
import { csv_uploaded } from "./csv_uploaded";
import { draft_email } from "./draft_email";
import { email } from "./email";
import { generate_area_chart } from "./generate_area_chart";
import { generate_bar_chart } from "./generate_bar_chart";
import { generate_image } from "./generate_image";
import { generate_line_chart } from "./generate_line_chart";
import { generate_pie_chart } from "./generate_pie_chart";
import { get_emails } from "./get_emails";
import { list_files } from "./list_files";
import { load_url } from "./load_url";
import { MeetingSummary as meeting_summary } from "./meeting_summary";
import { retrieve } from "./retrieve";
import { retrieve_by_pages } from "./retrieve_by_pages";
import { search } from "./search";
import { sql_query } from "./sql_query";
import { summary } from "./summary";
import { user_attachments } from "./user_attachments";
import { vision } from "./vision";
import { wolfram } from "./wolfram";
import { workspace_completed } from "./workspace_completed";

const eventClassName =
  " bg-muted/30 w-max group max-w-[90vw]  flex flex-row gap-1 items-center  rounded-3xl px-3 py-2 ";
const eventTextClassName =
  "text-muted-foreground/50 line-clamp-1 text-ellipsis text-sm";

export const dataroom_uploaded = ({ fileName }: { fileName: string }) => (
  <View className={eventClassName}>
    <File className="text-muted-foreground/50 mr-1 shrink-0" size={14} />
    <Text className={eventTextClassName}>
      File {fileName} has been uploaded
    </Text>
  </View>
);

export const dataroom_summarized = ({ fileName }: { fileName: string }) => (
  <View className={eventClassName}>
    <File className="text-muted-foreground/50 mr-1 shrink-0" size={14} />
    <Text className={eventTextClassName}>
      File {fileName} has been summarized
    </Text>
  </View>
);

export const user_joined = ({
  email,
  chatName,
  chatId,
}: {
  email: string;
  chatName: string;
  chatId?: string;
}) => (
  // <Link href={`/chats/${chatId}`}>
  <View className={eventClassName}>
    <UserCheck2 className="text-muted-foreground/50 mr-1 shrink-0" size={14} />
    <Text className={eventTextClassName}>
      User <Text className="px-1">{email}</Text> joined {chatName}
    </Text>
    <ChevronForward
      className="text-primary hidden group-hover:block"
      size={20}
    />
  </View>
  // </Link>
);

export const new_member = ({
  email,
  team,
}: {
  email: string;
  team: string;
}) => (
  <View className={eventClassName}>
    <UserPlus className="text-muted-foreground/50 mr-1 shrink-0" size={14} />
    <Text className={eventTextClassName}>
      User {email} joined team {team}
    </Text>
  </View>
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
    // <Link href={`/chats/${chatId}`}>
    <View className={eventClassName}>
      <Database className="text-muted-foreground/50 mr-1 shrink-0" size={14} />
      <Text className={eventTextClassName}>database connection created</Text>
      <ChevronForward
        className="text-primary hidden group-hover:block"
        size={20}
      />
    </View>
    // </Link>
  );
};

type ActionProps = {
  content: string;
  name: string;
  id?: string;
  userId?: string | null;
  chatId?: string | null;
  noContainer?: boolean;
  feed?: boolean | undefined;
  chatKind?: ChatKind | null;
};

const components = {
  audio_transcript,
  get_calendar_events,
  new_calendar_event,
  create_workspace,
  draft_email,
  email,
  // generate_chart ,
  generate_image,
  generate_line_chart,
  generate_bar_chart,
  generate_area_chart,
  generate_pie_chart,
  get_emails,
  list_files,
  load_url,
  meeting_summary,
  retrieve,
  retrieve_by_pages,
  search,
  summary,
  user_attachments,
  vision,
  wolfram,
  workspace_completed,
  dataroom_uploaded,
  dataroom_summarized,
  user_joined,
  new_member,
  workspace_plan,
  workspace_updated,
  sqlconnection_created,
  sql_query,
  app_notifications_permission,
  csv_uploaded,
  // csv_converted,
  // csv_error,
};

export function Fluid(props: ActionProps) {
  const {
    content,
    name,
    id = "",
    userId,
    chatId,
    noContainer,
    feed,
    chatKind,
  } = props;
  const { plan: subscription } = useSettings();

  if (!name || name === "system") return null;
  if (name.includes("_summarized")) return null;
  if (name.includes("_archived")) return null;

  try {
    const json = JSON.parse(content);
    const actions = components as Record<string, ComponentType<any>>;

    // return <Text>{JSON.stringify(json, null, 2)}</Text>;

    if (actions[name]) {
      const Render = actions[name] as ComponentType<any>;

      return (
        <Render
          chatId={chatId}
          id={id}
          userId={userId}
          {...json}
          noContainer={noContainer}
          feed={feed}
          chatKind={chatKind}
          content={json}
          subscription={subscription}
        />
      );
    }
    if (__DEV__) {
      return <Text>unknown action {name}</Text>;
    }
    return null;
  } catch (e) {
    console.log(e);

    return <Text>{JSON.stringify(props, null, 2)}</Text>;
  }
}
