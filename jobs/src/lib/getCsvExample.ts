import * as readline from "readline";
import { Readable } from "stream";

export async function getCsvExample(fileStream: Readable): Promise<string[]> {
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
