"use client";

import { createContext, PropsWithChildren, useState } from "react";

export const SelectContext = createContext<{
  isSelecting: boolean;
  setSelecting: (value: ((prevState: boolean) => boolean) | boolean) => void;
  ids: string[];
  setIds: (value: ((prevState: string[]) => string[]) | string[]) => void;
  selectMsg: (id: string | undefined) => void;
  selectMsgAll: (ids: string[]) => void;
  cancel: () => void;
  onSelect: (id: string | undefined) => void;
  selectAction: (id: string | undefined, requestId: string) => void;
}>({
  isSelecting: false,
  setSelecting: () => {},
  ids: [],
  setIds: () => {},
  selectMsg: () => {},
  selectMsgAll: () => {},
  cancel: () => {},
  onSelect: () => {},
  selectAction: () => {},
});

export const SelectProvider = ({ children }: PropsWithChildren) => {
  const [isSelecting, setSelecting] = useState<boolean>(false);
  const [ids, setIds] = useState<string[]>([]);

  const selectMsg = (id: string | undefined) => {
    if (isSelecting && id) {
      !ids.includes(id)
        ? setIds([...ids, id])
        : setIds(ids.filter((msg) => msg !== id));
    }
  };

  const selectMsgAll = (ids: string[]) => {
    if (isSelecting) {
      setIds(ids);
    }
  };

  const selectAction = (id: string | undefined, requestId: string) => {
    if (isSelecting && id) {
      !ids.includes(id)
        ? setIds([...ids, id, ...(requestId ? [requestId] : [])])
        : setIds(ids.filter((msg) => msg !== id && msg !== requestId));
    }
  };

  const cancel = () => {
    setSelecting(false);
    setIds([]);
  };

  const onSelect = (id: string | undefined) => {
    if (id && !isSelecting) {
      setIds([...ids, id]);
      setSelecting(true);
    }
  };

  return (
    <SelectContext.Provider
      value={{
        isSelecting,
        setSelecting,
        ids,
        setIds,
        selectMsg,
        selectMsgAll,
        cancel,
        onSelect,
        selectAction,
      }}
    >
      {children}
    </SelectContext.Provider>
  );
};
