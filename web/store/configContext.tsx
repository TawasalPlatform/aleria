import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
} from "react";
import reducer from "./reducer";
import { Config, ConfigAction } from "@/types/common";

type State = {
  configs: Config[];
  dispatch: React.Dispatch<ConfigAction>;
};

const ConfigContext = createContext<State | undefined>(undefined);

const ConfigProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [configs, dispatch] = useReducer(reducer, [], () => {
    let storedData;
    if (typeof window !== "undefined") {
      storedData = localStorage.getItem("configs");
    }
    return storedData ? JSON.parse(storedData) : [];
  });

  useEffect(() => {
    localStorage.setItem("configs", JSON.stringify(configs));
  }, [configs]);

  return (
    <ConfigContext.Provider value={{ configs, dispatch }}>
      {children}
    </ConfigContext.Provider>
  );
};

const useConfigs = (): State => {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error("useConfig must be used within a ConfigProvider");
  }
  return context;
};

export { ConfigProvider, useConfigs };
