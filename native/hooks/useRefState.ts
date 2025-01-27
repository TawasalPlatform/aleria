import { useRef, useState } from "react";

export function useRefState<T>(initialValue: T) {
  const [state, setState] = useState(initialValue);
  const ref = useRef(initialValue);

  return [
    state,
    (newValue: T) => {
      setState(newValue);
      ref.current = newValue;
    },
    ref,
  ] as const;
}
