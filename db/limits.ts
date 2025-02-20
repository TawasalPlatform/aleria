import { Plan } from "@aleria/db/types";

export const limits: Record<Plan, { storage: number; messages: number }> = {
  lite: {
    messages: Number(process.env.NEXT_PUBLIC_LITE_MESSAGES_LIMIT!),
    storage: Number(process.env.NEXT_PUBLIC_LITE_STORAGE_LIMIT!),
  },
  pro: {
    messages: Number(process.env.NEXT_PUBLIC_PRO_MESSAGES_LIMIT!),
    storage: Number(process.env.NEXT_PUBLIC_PRO_STORAGE_LIMIT!),
  },
  enterprise: {
    messages: Number(process.env.NEXT_PUBLIC_ENTERPRISE_MESSAGES_LIMIT!),
    storage: Number(process.env.NEXT_PUBLIC_ENTERPRISE_STORAGE_LIMIT!),
  },
  ultimate: {
    messages: Infinity,
    storage: Infinity,
  },
};
