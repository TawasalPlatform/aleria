import {
  format as fnsFormat,
  formatDistanceToNowStrict as fnsFormatDistanceToNowStrict,
  FormatDistanceToNowStrictOptions,
} from "date-fns";
import { enUS as en, Locale } from "date-fns/locale";
import { UserLanguage } from ".";

const dateLocales: Record<UserLanguage, Locale> = { en };

export const formatDate = (
  date: string | Date,
  formatStr: string,
  language: UserLanguage,
) => fnsFormat(date, formatStr, { locale: dateLocales[language] });

export const formatDistanceToNowStrict = (
  date: string | Date,
  options: FormatDistanceToNowStrictOptions,
  language: UserLanguage,
) =>
  fnsFormatDistanceToNowStrict(date, {
    ...options,
    locale: dateLocales[language],
  });
