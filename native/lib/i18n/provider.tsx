"use client";
import { FormatDistanceToNowStrictOptions } from "date-fns";
import { isObject } from "lodash";
import React, { ReactNode } from "react";
import { formatDate, formatDistanceToNowStrict } from "./dates";
import { getLanguageSettings, translations } from "./settings";

export const useTranslations = () => {
  const language = getLanguageSettings()?.lang ?? "en";
  const t = translations();

  return {
    ...t,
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
