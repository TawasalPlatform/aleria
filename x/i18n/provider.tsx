"use client";
import { FormatDistanceToNowStrictOptions } from "date-fns";
import { isObject } from "lodash";
import React, { createContext, ReactNode, useContext } from "react";
import { Translations, UserLanguage } from ".";
import { formatDate, formatDistanceToNowStrict } from "./dates";

type Context = {
  language: UserLanguage;
  translations: Translations;
};
export const LangContext = createContext<Context>({} as Context);

// Create a provider component
export const LangProvider = (props: {
  language: UserLanguage;
  translations: Translations;
  children: ReactNode;
}) => {
  return (
    <LangContext.Provider value={props}>{props.children}</LangContext.Provider>
  );
};

export const useTranslations = () => {
  const { language, translations } = useContext(LangContext);

  return {
    ...translations,
    language,
    format: (format: string, values: Record<string, ReactNode>) => {
      if (Object.values(values).some((value) => isObject(value))) {
        return formatElements(format, values);
      }
      return formatString(format, values);
    },
    formatDate: (date: string | Date, format: string) => {
      return formatDate(date, format, language);
    },
    formatDistanceToNowStrict: (
      date: string | Date,
      options: FormatDistanceToNowStrictOptions,
    ) => {
      return formatDistanceToNowStrict(date, { ...options }, language);
    },
  } as const;
};

const formatString = (format: string, values: Record<string, ReactNode>) => {
  return format.replace(/{(\w+)}/g, (match, key) => `${values[key] ?? ""}`);
};

const formatElements = (format: string, values: Record<string, ReactNode>) => {
  return format.match(/{[A-z]+}|[^{}]+/g)?.map((item, index) => {
    const key = item.match(/{(\w+)}/g)?.[0]?.replaceAll(/[{}]/g, "");
    if (key) {
      return <React.Fragment key={index}>{values[key]}</React.Fragment>;
    }
    return <React.Fragment key={index}>{item}</React.Fragment>;
  });
  return format;
};
