import EventEmitter from "events";

export const internalEmitter = new EventEmitter();

import { onSummarized } from "@aleria/ws/src/socket/dataroom/summarized";
import { onUploaded } from "@aleria/ws/src/socket/dataroom/uploaded";
import { onAction } from "@aleria/ws/src/socket/messages/action";
import { onExpand } from "@aleria/ws/src/socket/messages/expand";
import { onShrink } from "@aleria/ws/src/socket/messages/shrink";
import { onJoined } from "@aleria/ws/src/socket/user/joined";

// internal listeners
internalEmitter.on("dataroom_uploaded", onUploaded);
internalEmitter.on("dataroom_summarized", onSummarized);
internalEmitter.on("user_joined", onJoined);
internalEmitter.on("expand_history", onExpand);
internalEmitter.on("shrink_history", onShrink);
internalEmitter.on("action_fulfilled", onAction);
