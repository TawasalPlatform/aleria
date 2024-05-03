import * as fs from "fs";
import * as readline from "readline";

export async function getCsvExample(filePath: string): Promise<string[]> {
  const fileStream = fs.createReadStream(filePath, { encoding: "utf-8" });
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity,
  });

  let lines: string[] = [];
  let lineCount = 0;

  for await (const line of rl) {
    lines.push(line);
    lineCount++;
    if (lineCount === 5) {
      break;
    }
  }

  return lines;
}

export function extractTableSchema(sqlScript: string) {
  // Regular expression to match everything between the parentheses following CREATE TABLE
  const regex = /CREATE TABLE\s+\w+\s+\(([\s\S]*?)\)/;
  const match = sqlScript.match(regex);
  if (match && match[1]) {
    return match[1].trim(); // Return the matched schema part, trimmed for whitespace
  }
  return null; // Return null if no match found
}
