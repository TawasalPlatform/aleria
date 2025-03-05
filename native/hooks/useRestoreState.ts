import { useState } from "react";

const restore: Record<string, any> = {};

// there is a case when LiveActivity restarts the whole app, including the OrbProvider, but not the js thread itself
// so this hook backups values in memory to restore them after the app is restarted

export const useRestoreState = <T>(
  key: string,
  initialValue: T,
): [T, (newValue: T) => void] => {
  const [state, setState] = useState<T>(restore[key] ?? initialValue);

  const setAndSaveState = (newValue: T) => {
    restore[key] = newValue;
    setState(newValue);
  };

  return [state, setAndSaveState];
};
