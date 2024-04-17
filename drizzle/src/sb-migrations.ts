import fs from "fs";
import postgres from "postgres";

type Message = { role: "assistant" | "user"; content: string };

const sql = postgres(
  `postgres://postgres.acdqyzkmxtenyoamguom:${process.env.SUPABASE_DB_PASS}@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres`,
);
const dict = {};

const result = await sql`
 select knowledge, id, "user" from agents
`;
const knowledgeMap = result.reduce((acc, { knowledge, id, user }) => {
  if (knowledge !== undefined && knowledge.length > 0 && user !== null) {
    try {
      knowledge.forEach(({ name }: any) => {
        if (!acc[name]) {
          acc[name] = [];
        }
        const item = { id, user };
        // Convert the item to a string and check if it exists in the map
        const itemString = JSON.stringify(item);
        if (
          !acc[name].some(
            (existingItem: any) => JSON.stringify(existingItem) === itemString,
          )
        ) {
          acc[name].push(item);
        }
      });
    } catch (error) {
      console.log(error);
    }
  }
  return acc;
}, {});

console.log("map", Object.keys(knowledgeMap).length);

const data = JSON.stringify(knowledgeMap, null, 2);

// Write the JSON string to a file
fs.writeFile("knowledgeMap.json", data, (err) => {
  if (err) {
    console.error("An error occurred while writing the file:", err);
    return;
  }
  console.log("The file has been saved!");
});

// await sql`
//   select history, id from agents_old
// `.forEach(({ history, id }) => {
//   console.log(id);
//   console.log(history.length);

//   try {
//     (history as Message[]).forEach(async ({ role, content }, i) => {
//       const timestamp = format(
//         addMinutes(new Date(), i + 1),
//         "yyyy-MM-dd HH:mm:ss.SSSSSS",
//       );
//       await sql`INSERT INTO public.messages (id, agent_id, role, content, timestamp) VALUES (${nanoid()}, ${id}, ${role}, ${content.replaceAll("'", "''")}, ${timestamp})`;
//     });
//   } catch {
//     console.log(history);
//   }
// });

function addMinutes(date: Date, minutes: number) {
  date.setMinutes(date.getMinutes() + minutes);
  return date;
}
