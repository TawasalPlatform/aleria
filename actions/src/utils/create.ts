import { getDefinition } from "@aleria/actions/src/utils/getExample";
import { Model, Plan } from "@aleria/db";

export type Shot = {
  role: "user" | "assistant";
  content: string;
};

export type Action<Params = never, Result = never> = (payload: {
  userId: string;
  chatId?: string;
  actionMessageId: string;
  model: Model;
  params: Params;
}) => Promise<
  | { result: Result; instructions?: string }
  | {
      error: string;
      instructions: string;
    }
>;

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

export function createAction<Params = never, Result = never>({
  name,
  prompt,
  action,
  schema,
  shots,
  plans = ["lite", "pro", "enterprise", "ultimate"],
}: {
  action: Action<Params, Result>;
  name: string;
  prompt: string;
  shots?: Shot[];
  schema?: Partial<Serialized<Params>>;
  plans?: Plan[];
}) {
  const definition = getDefinition(prompt, {
    name: name,
    params: schema,
  });

  return { run: action, definition, schema, shots, plans };
}
