import { getDefinition } from "@aleria/actions/src/utils/getExample";
import { Model } from "@aleria/db";

export type Shot = {
  role: "user" | "assistant";
  content: string;
};

type Serialized<T> = {
  [P in keyof T]: T[P] extends Date
    ? string
    : T[P] extends Array<any>
      ? SerializedArray<T[P]>
      : T[P] extends object
        ? Serialized<T[P]>
        : T[P];
};

type SerializedArray<T extends Array<any>> =
  T extends Array<infer U> ? Serialized<U>[] : never;

export function createAction<Params, Result>({
  name,
  prompt,
  action,
  schema,
  shots,
}: {
  action: (params: {
    userId: string;
    chatId?: string;
    actionMessageId: string;
    model: Model;
    params: Params;
  }) => Promise<
    | Result
    | {
        data: { error: string };
        err: any;
      }
  >;
  name: string;
  prompt: string;
  shots?: Shot[];
  schema?: Partial<Serialized<Params>>;
}) {
  const definition = getDefinition(prompt, {
    name: name,
    params: schema,
  });

  return { run: action, definition, schema, shots };
}
