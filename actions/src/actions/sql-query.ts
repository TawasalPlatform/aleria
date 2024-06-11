import type { StrippedDoc } from "@aleria/db";
import { format } from "date-fns";
import path from "path";
import { getDefinition } from "./getExample";

const currentDate = format(new Date(), "MMMM yyyy");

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

const schema = {
  function_name: "sql_query",
  params: {
    query: "sql query",
  },
};

const rules = `Be thoughtful and create sql queries based only this schema, don't make up new columns besides provided. If user asks something relative dates, you must reason based on current date: ${currentDate}. If not asked about dates – don't use it.`;

export const getPrompt = (docs: StrippedDoc[] | null) => {
  const csvs = getCsvs(docs);

  if (csvs && csvs.length > 0) {
    const summaries = csvs?.map(({ summary }) => summary).join(" ");
    const definition = getDefinition(
      "Search in table structured database using sql",
      schema,
    );

    return definition + "\n" + summaries + "\n" + rules;
  }
};
