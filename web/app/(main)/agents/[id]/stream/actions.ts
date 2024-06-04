// "use server";

// import { chunks, db } from "@aleria/db";
// import { eq } from "drizzle-orm";
// import { revalidatePath } from "next/cache";

// export type Chunk = typeof chunks.$inferSelect;

// export const summarizeAudio = async (agentId: string, transcript: string) => {
//   try {
//     const response = await fetch(
//       `${process.env.NEXT_PUBLIC_JOBS_API_URL}/chunk/${agentId}`,
//       {
//         method: "POST",
//         body: JSON.stringify(transcript),
//         headers: {
//           Accept: "application/json",
//         },
//       },
//     );

//     const res = await response.json();

//     console.log({ res });

//     return res;
//   } catch (err) {
//     console.error(`error sending to summary: ${err}`);

//     throw err;
//   }
// };

// export async function saveChunks(
//   payload: (typeof chunks.$inferInsert)[],
//   agentId: string,
// ) {
//   // await db.delete(chunks).where(eq(chunks.agentId, agentId));

//   // await db.insert(chunks).values(payload);

//   revalidatePath(`/stream/${agentId}`);
// }

// // export const getSummaries = async (agentId: string) => {
// //   // const res = await db.query.messages.findMany({
// //   //   where: eq(chunks.agentId, agentId),
// //   // });
// //   revalidatePath(`/stream/${agentId}`);
// //   // return res;
// // };

// // export async function getChunks(agentId: string) {
// //   return await db.select().from(chunks).where(eq(chunks.agentId, agentId));
// // }
