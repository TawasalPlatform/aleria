"use client";
import { createContext, ReactNode, useContext } from "react";
import { Translations } from ".";

// Create a context
export const LangContext = createContext<Translations>({} as Translations);

// Create a provider component
export const LangProvider = (props: {
  translations: Translations;
  children: ReactNode;
}) => {
  return (
    <LangContext.Provider value={props.translations}>
      {props.children}
    </LangContext.Provider>
  );
};

export const useTranslations = () => {
  return useContext(LangContext);
};
