"use client";

import { parse } from "@/lib/partial-json";
import { ARR, OBJ, STR } from "@/lib/partial-json/options";
import { Message } from "ai";

export function getJsons(input: string): (any | null)[] | null {
  const jsonMatches = input?.match(
    /\{(?:[^{}]|(?:\{(?:[^{}]|(?:\{[^{}]*\}))*\}))*\}/g,
  );

  if (jsonMatches) {
    return jsonMatches
      .map((match) => {
        try {
          return JSON.parse(match);
        } catch (e) {
          console.log("failed match", match, e);
          return null;
        }
      })
      .filter((value) => !!value);
  }
  return null;
}

export function extractLastJson(content?: string) {
  if (!content) {
    return;
  }
  const jsons = getJsons(content);
  return jsons?.[jsons.length - 1];
}

export function partialParse(message: Message) {
  if(message?.content && message?.role === 'assistant') {
    return parse(message.content, STR | OBJ | ARR);
  }
  return;
}
