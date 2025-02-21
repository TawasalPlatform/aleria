import { Limits } from "@aleria/db";

export const limits: Limits = {
  lite: {
    messages: Number(process.env.EXPO_PUBLIC_LITE_MESSAGES_LIMIT!),
    storage: Number(process.env.EXPO_PUBLIC_LITE_STORAGE_LIMIT!),
  },
  pro: {
    messages: Number(process.env.EXPO_PUBLIC_PRO_MESSAGES_LIMIT!),
    storage: Number(process.env.EXPO_PUBLIC_PRO_STORAGE_LIMIT!),
  },
  enterprise: {
    messages: Number(process.env.EXPO_PUBLIC_ENTERPRISE_MESSAGES_LIMIT!),
    storage: Number(process.env.EXPO_PUBLIC_ENTERPRISE_STORAGE_LIMIT!),
  },
  ultimate: {
    messages: Infinity,
    storage: Infinity,
  },
};
