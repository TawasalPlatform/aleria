"use client";

import { Model } from "@aleria/db";
import {
  createContext,
  Dispatch,
  PropsWithChildren,
  SetStateAction,
  useContext,
  useState,
} from "react";

export const ModelContext = createContext<{
  model: Model;
  setModel: Dispatch<SetStateAction<Model>>;
}>({
  model: "aleria",
  setModel: () => null,
});

export function ModelProvider({ children }: PropsWithChildren) {
  const [model, setModel] = useState<Model>("aleria");

  return (
    <ModelContext.Provider
      value={{
        model,
        setModel,
      }}
    >
      {children}
    </ModelContext.Provider>
  );
}

export const useModel = () => useContext(ModelContext);
