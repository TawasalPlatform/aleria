import { ExtendedMessage } from "@aleria/db";
import groupBy from "lodash/groupBy";

export function groupMessages(messages: ExtendedMessage[]) {
  function createTitle(message: ExtendedMessage): string {
    if ("timestamp" in message) {
      const messageDate = new Date(message.timestamp);
      const today = new Date();

      const isToday =
        messageDate.getFullYear() === today.getFullYear() &&
        messageDate.getMonth() === today.getMonth() &&
        messageDate.getDate() === today.getDate();

      if (isToday) {
        return "today";
      }

      return messageDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        weekday: "long",
      });
    } else {
      return "today";
    }
  }

  return groupBy(messages, (message) => {
    return createTitle(message);
  });
}
