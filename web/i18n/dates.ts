import { format } from "date-fns/format";
import { ar, enUS as en, Locale } from "date-fns/locale";
import { UserLanguage } from ".";

const dateLocales: Record<UserLanguage, Locale> = { en, ar };

export const formatDate = (
  date: string | Date,
  formatStr: string,
  language: UserLanguage,
) => format(date, formatStr, { locale: dateLocales[language] });
