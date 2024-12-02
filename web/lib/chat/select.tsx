"use client";

import { Chat, Workspace } from "@aleria/db";
import DragSelect, { DSInputElement } from "dragselect";
import {
  createContext,
  PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";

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
  deselectMsg: (id: string | undefined) => void;
  toggleMsg: (id: string | undefined) => void;
  workspaces?: Workspace[];
  chatList?: Chat[];
  ds: DragSelect<DSInputElement> | undefined;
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
  deselectMsg: () => {},
  toggleMsg: () => {},
  workspaces: [],
  chatList: [],
  ds: undefined,
});

type Props = PropsWithChildren & {
  workspaces?: Workspace[];
  chatList?: Chat[];
  onDelete?: (ids: string[] | undefined) => void;
};

export const SelectProvider = ({
  workspaces,
  children,
  chatList,
  onDelete,
}: Props) => {
  const [ds, setDS] = useState<DragSelect<DSInputElement>>();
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

  const deselectMsg = (id: string | undefined) => {
    if (isSelecting && id) {
      setIds(ids.filter((msg) => msg !== id));
    }
  };

  const toggleMsg = (id: string | undefined) => {
    if (id) {
      if (isSelecting) {
        if (ids.includes(id)) {
          setIds(ids.filter((msg) => msg !== id));
        } else {
          setIds([...ids, id]);
        }
      } else {
        setIds([id]);
        setSelecting(true);
      }
    }
  };

  useEffect(() => {
    if (isSelecting) {
      setDS((prevState) => {
        if (prevState) return prevState;
        return new DragSelect({
          draggability: false,
          area: document.getElementById("ds-area")!,
        });
      });

      return () => {
        if (ds) {
          ds.stop();
          setDS(undefined);
        }
      };
    }
  }, [ds, isSelecting]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isSelecting) {
        e.preventDefault();

        setSelecting(false);
        setIds([]);

        if (ds) ds.clearSelection();
      }

      if (onDelete && (e.key === "Backspace" || e.key === "Delete")) {
        onDelete(ids);
      }
    };

    document.addEventListener("keydown", down);

    return () => document.removeEventListener("keydown", down);
  }, [isSelecting]);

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
        deselectMsg,
        toggleMsg,
        workspaces,
        chatList,
        ds,
      }}
    >
      {children}
    </SelectContext.Provider>
  );
};

export function useDragSelect() {
  return useContext(SelectContext);
}
