"use client";

import { saveModel } from "@/app/actions";
import { Model } from "@aleria/db";
import { createContext, PropsWithChildren, useContext, useState } from "react";

export const ModelContext = createContext<{
  model: Model;
  setModel: (model: Model) => Promise<string>;
}>({
  model: "aleria",
  setModel: async (model: Model) => model,
});

export function ModelProvider({
  children,
  savedModel,
}: PropsWithChildren<{ savedModel?: Model | null }>) {
  const [model, setModel] = useState<Model>(savedModel || "aleria");

  async function save(model: Model) {
    setModel(model);
    await saveModel(model);
    return model;
  }

  return (
    <ModelContext.Provider
      value={{
        model,
        setModel: save,
      }}
    >
      {children}
    </ModelContext.Provider>
  );
}

export const useModel = () => useContext(ModelContext);
