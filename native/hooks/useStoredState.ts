import * as SecureStore from "expo-secure-store";
import { useState } from "react";

export default function useStoredState<T extends string = string>(
  key: string,
  defaultValue: T,
) {
  const [value, setValue] = useState<T>(
    (SecureStore.getItem(key, {
      keychainAccessible: SecureStore.ALWAYS,
    }) as T) || defaultValue,
  );

  const setStoredValue = (newValue: T) => {
    setValue(newValue);
    SecureStore.setItem(key, newValue, {
      keychainAccessible: SecureStore.ALWAYS,
    });
  };

  return [value, setStoredValue] as const;
}
