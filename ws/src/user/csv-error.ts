import { getUserById } from "@aleria/db";
import { sendMessage } from "@aleria/ws/src/chats/send";
import { nanoid } from "nanoid";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  error: string;
  docId: string;
  tableName: string;
  columns: string;
};

const instructions = `based on the error message instruct user how to change csv table settings to avoid error in a human language
– remember there are for types acceptable for data from csv: text | date | numeric | boolean
– provide instruction to fix exact column type you have in the error message
– by the way, often he don't need to fix something in file itself
– error coming from step when he converting csv to aleria table
– if it is data type error, say to him that he needs to choose correct data type and give column(s) that can cause error
– if it is about zero-length delimited identifier, that means he have column with no header title
– dont give a slop of text, be very specific and on point how to fix, nobody wants to read a lot of text
– really, you are not helpful if you give a wall of text, be straight on point`;

export const onCsvError = async ({
  userId,
  error,
  docId,
  tableName,
  columns,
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
          instructions,
          docId,
          tableName,
          columns,
        }),
        user,
      });
    }
  } catch (e) {
    logger.error(`on upsert csv error:`, { e });
  }
};
