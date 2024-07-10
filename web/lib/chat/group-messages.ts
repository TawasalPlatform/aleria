import { Message } from "@/types/common";
import { ExtendedMessage } from "@aleria/db";
import groupBy from "lodash/groupBy";

export function groupMessages(messages: ExtendedMessage[]) {
  function createTitle(message: Message): string {
    if (!message.timestamp) {
      return "Today";
    }

    const messageDate = new Date(message?.timestamp ?? "");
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
  }

  return groupBy(messages, (message) => {
    return createTitle(message);
  });
}
