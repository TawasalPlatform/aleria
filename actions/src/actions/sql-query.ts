import type { StrippedDoc } from "@aleria/db";
import path from "path";

export async function action(args: any) {
  const { query } = args;
  const url = new URL(`${process.env.PUBLIC_URL}/api/sql?query=${query}`);

  const result = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  return await result.json();
}

const getCsvs = (docs: StrippedDoc[] | null) => {
  return docs?.filter(({ filePath }) => {
    const ext = path.parse(filePath).ext.toLowerCase();
    return ext === ".csv";
  });
};

// ${
//   isCsvs &&
//   `– Search in table structured database using sql: \`{function_name:"get_with_params",params:{url:'${process.env.NEXT_PUBLIC_URL}/api/sql', query: "sql query"}}\`
//   ${csvs.map(({ summary }) => summary).join(" ")}`
// }
// Be thoughtful and create sql queries based only this schema, don't make up new columns besides provided. If user asks something relative dates, you must reason based on current date: ${currentDate}. If not asked about dates – don't use it.

export const getCsvAction = (docs: StrippedDoc[] | null) => {
  const csvs = getCsvs(docs);
  const summaries = csvs?.map(({ summary }) => summary).join(" ");

  if (csvs && csvs.length > 0) {
    return (
      `Request to docs in database:
     \`{ function_name:"sql_query", params:{ query: "sql query" }}\`` +
      summaries
    );
  }
};
