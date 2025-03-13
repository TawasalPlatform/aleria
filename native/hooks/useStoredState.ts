import storage from "@/lib/store";
import { useEffect, useState } from "react";

export function useStoredState<T extends string = string>(
  key: string,
  defaultValue: T,
) {
  const [value, setValue] = useState<T>(
    (storage.getItem(key) as T) || defaultValue,
  );

  const setStoredValue = (newValue?: T) => {
    if (newValue !== undefined) {
      storage.setItem(key, newValue);
    } else {
      storage.deleteItem(key);
    }
  };

  useEffect(() => {
    const listener = storage.listen(key, (newValue) => {
      setValue(newValue as T);
    });

    return listener.remove;
  }, []);

  return [value, setStoredValue] as const;
}

export function useStoredObject<T extends any>(key: string, defaultValue?: T) {
  const [value, setValue] = useStoredState<string>(
    key,
    JSON.stringify(defaultValue),
  );

  return [
    value && JSON.parse(value),
    (newValue?: T) =>
      setValue(newValue !== undefined ? JSON.stringify(newValue) : undefined),
  ] as const;
}
