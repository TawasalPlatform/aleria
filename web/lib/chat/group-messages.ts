import { DbOrClientMessage } from "@/lib/chat/use-chat";
import groupBy from "lodash/groupBy";

export function groupMessages(messages: DbOrClientMessage[]) {
  function createTitle(message: DbOrClientMessage): string {
    if ("timestamp" in message) {
      const messageDate = new Date(message.timestamp);
      const today = new Date();

      const isToday =
        messageDate.getFullYear() === today.getFullYear() &&
        messageDate.getMonth() === today.getMonth() &&
        messageDate.getDate() === today.getDate();

      if (isToday) {
        return "Today";
      }

      return messageDate.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        weekday: "short",
      });
    } else {
      return "Today";
    }
  }

  return groupBy(messages, (message) => {
    return createTitle(message);
  });
}
