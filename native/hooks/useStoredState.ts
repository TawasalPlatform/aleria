import * as SecureStore from "expo-secure-store";
import { useState } from "react";

export default function useStoredState<T extends string = string>(
  key: string,
  defaultValue: T,
) {
  const [value, setValue] = useState<T>(
    (SecureStore.getItem(key) as T) || defaultValue,
  );

  const setStoredValue = (newValue: T) => {
    setValue(newValue);
    SecureStore.setItem(key, newValue);
  };

  return [value, setStoredValue] as const;
}
