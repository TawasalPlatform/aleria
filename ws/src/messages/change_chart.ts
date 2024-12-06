import { db, messages } from "@aleria/db";
import { eq, sql } from "drizzle-orm";
import { wsLogger } from "../logger";

type Payload = {
  userId: string;
  messageId: string;
  role: string;
  options: any;
};

// export const onChartChanged = async (payload: Payload) => {
//   const { messageId, role, userId } = payload;
//   const ulogger = wsLogger({ id: userId });

//   ulogger.debug("onChartChanged event with payload: ", payload);

//   try {
//     await db
//       .update(messages)
//       .set({
//         role,
//         // sql.raw(
//         //   `(jsonb_set(content::jsonb, '{isExpanded}', 'false'::jsonb))`,
//         // ),
//       })
//       .where(eq(messages.id, messageId));

//     // await db
//     //   .update(messages)
//     //   .set({ role: sql.raw(`CONCAT(role, '_summarized')`) })
//     //   .where(eq(messages.id, messageId));
//   } catch (e) {
//     ulogger.error("onChartChanged error", { e });
//   }
// };

export const onChartChanged = async (payload: Payload) => {
  const { messageId, role, userId, options } = payload;
  const ulogger = wsLogger({ id: userId });

  ulogger.debug("onChartChanged event with payload: ", payload);

  try {
    await db
      .update(messages)
      .set({
        role,
        content: sql.raw(`
            jsonb_set(
              content::jsonb, 
              '{params,chartOptions}', 
              '${JSON.stringify(options)}'::jsonb
            )
          `),
      })
      .where(eq(messages.id, messageId));
  } catch (e) {
    ulogger.error("onChartChanged error", { e });
  }
};
