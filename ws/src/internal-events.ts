import { SocketEvents } from "@aleria/db";
import EventEmitter from "events";

type Events = SocketEvents;

interface Emitter {
  on: <Event extends keyof Events>(
    event: Event,
    callback: (payload: Parameters<Events[Event]>[0]) => void,
  ) => void;

  emit: <Event extends keyof Events>(
    event: Event,
    payload: Parameters<Events[Event]>[0],
  ) => void;
}

export const emitter = new EventEmitter() as unknown as Emitter;

import { onChatDeleted } from "@aleria/ws/src/chats/delete";
import { onChatRepinned } from "@aleria/ws/src/chats/repinned";
import {
  onDataroomCreateDatabase,
  onDataroomSyncDatabase,
} from "@aleria/ws/src/dataroom/database";
import { onFileDeleted } from "@aleria/ws/src/dataroom/delete";
import { onSummarized } from "@aleria/ws/src/dataroom/summarized";
import { onUploaded } from "@aleria/ws/src/dataroom/uploaded";
import { onMeetingSummarized } from "@aleria/ws/src/meeting/summarized";
import { onExpand } from "@aleria/ws/src/messages/expand";
import { onShrink } from "@aleria/ws/src/messages/shrink";
import { onEmail } from "@aleria/ws/src/user/email";
import { onJoined } from "@aleria/ws/src/user/joined";
import { onNewMember } from "@aleria/ws/src/user/new-member";
import { onCompleted } from "@aleria/ws/src/workspaces/completed";
import { onPlanAndExecute } from "@aleria/ws/src/workspaces/plan";
import { onChartChanged } from "./messages/change_chart";

// internal listeners
emitter.on("dataroom_uploaded", onUploaded);
emitter.on("dataroom_summarized", onSummarized);
emitter.on("user_joined", onJoined);
emitter.on("expand_history", onExpand);
emitter.on("shrink_history", onShrink);
emitter.on("send_email", onEmail);
emitter.on("new_member", onNewMember);
emitter.on("chat_repinned", onChatRepinned);
emitter.on("delete_chat", onChatDeleted);
emitter.on("workspace_completed", onCompleted);
emitter.on("workspace_plan_and_execute", onPlanAndExecute);
emitter.on("meeting_summarized", onMeetingSummarized);
emitter.on("chart_changed", onChartChanged);
emitter.on("dataroom_create_database", onDataroomCreateDatabase);
emitter.on("dataroom_sync_database", onDataroomSyncDatabase);
emitter.on("delete_file", onFileDeleted);
