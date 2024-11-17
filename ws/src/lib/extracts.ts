import { type Logger } from "@aleria/ws/src/logger";

export function getContentWithoutFunctionCall(content: string) {
  const pattern = /<functioncall>[\s\S]*?<\/functioncall>/g;

  return content.replace(pattern, "");
}

export function extractParams(params: string | object, ulogger: Logger) {
  if (typeof params === "string") {
    try {
      return JSON.parse(params);
    } catch (e) {
      ulogger.error("tried to extract params", { e, params });

      return params;
    }
  }

  return params;
}

// FIXME: remove this shit
export const extractActionCalls = (
  completion: string,
  ulogger: Logger,
): any[] | undefined => {
  ulogger.log("extract action calls", { completion });

  completion = completion.trim();

  const pattern = /<functioncall>[\s\S]*?<\/functioncall>/gs;
  const matches = completion.match(pattern);

  if (!matches) return;

  const res: { name: string; params: object }[] = [];

  for (const match of matches) {
    const matchValue = match.substring(
      "<functioncall>".length,
      match.length - "</functioncall>".length,
    );

    ulogger.debug("parsing match", { matchValue });

    const { name, params: rawParams } = JSON.parse(matchValue);
    const params = extractParams(rawParams, ulogger);

    res.push({ name, params });
  }

  if (res.length > 0) return res;

  return;
};
