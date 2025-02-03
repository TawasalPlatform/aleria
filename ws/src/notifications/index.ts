import { SocketEvents } from "@aleria/db";
import invoke from "@aleria/jobs/src/invoke";
import { User } from "@aleria/ws/src/socket";

type Payload<T extends keyof SocketEvents> = Parameters<SocketEvents[T]>[0];

const { sendPushToChat } = invoke;

export default {
  newMessage: (payload: Payload<"message_send">, user: User) => {
    console.log("notifications.newMessage");
    if (payload.chatId) {
      sendPushToChat({
        message: `${user?.email?.split("@")[0] ?? ""}: ${payload.content.substring(0, 70)}`,
        chatId: payload.chatId,
        exceptUserId: user.id,
      });
    }
  },
};
