import EventEmitter from "events";

export const emitter = new EventEmitter();

import { onChatRepinned } from "@/chats/repinned";
import { onSummarized } from "@aleria/ws/src/dataroom/summarized";
import { onUploaded } from "@aleria/ws/src/dataroom/uploaded";
import { onExpand } from "@aleria/ws/src/messages/expand";
import { onShrink } from "@aleria/ws/src/messages/shrink";
import { onJoined } from "@aleria/ws/src/user/joined";
import { onDownload } from "./user/download";
import { onEmail } from "./user/email";
import { onNewMember } from "./user/new-member";

// internal listeners
emitter.on("dataroom_uploaded", onUploaded);
emitter.on("dataroom_summarized", onSummarized);
emitter.on("user_joined", onJoined);
emitter.on("expand_history", onExpand);
emitter.on("shrink_history", onShrink);
emitter.on("send_email", onEmail);
emitter.on("file_download", onDownload);
emitter.on("new_member", onNewMember);
emitter.on("chat_repinned", onChatRepinned);
