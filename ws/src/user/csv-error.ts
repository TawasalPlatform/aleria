import { getUserById } from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/chats/send";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  error: string;
  docId: string;
  tableName: string;
};

export const onCsvError = async ({
  userId,
  error,
  docId,
  tableName,
}: Payload) => {
  const logger = wsLogger({ id: userId });
  const user = await getUserById(userId);

  try {
    if (user) {
      await sendMessage({
        id: nanoid(),
        chatId: null,
        role: "csv_error",
        content: JSON.stringify({
          error,
          instructions:
            "based on the error message instruct user how to change csv table settings to avoid error in a human language, remember there are for types acceptable for data from csv: text | date | numeric | boolean, provide instruction to fix exact column type you have in the error message",
          docId,
          tableName,
        }),
        user,
      });
    }
  } catch (e) {
    logger.error(`on upsert csv error:`, { e });
  }
};
