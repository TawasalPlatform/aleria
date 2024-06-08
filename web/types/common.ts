import { agents, logs, users } from "@aleria/db";
import {
  AgCartesianChartOptions,
  AgChartOptions,
  AgHierarchyChartOptions,
  AgPolarChartOptions,
  AgTopologyChartOptions,
} from "ag-charts-community";

export type { Message } from "@aleria/db";

export type Agent = typeof agents.$inferSelect;
export type User = typeof users.$inferSelect;

export type Log = typeof logs.$inferSelect & { extra: any };

type AgChartOptionsSeries =
  | AgCartesianChartOptions["series"]
  | AgPolarChartOptions["series"]
  | AgHierarchyChartOptions["series"]
  | AgTopologyChartOptions["series"]
  | undefined;

export interface ChatMessage {
  userId: string | null;
  role: string;
  content: string;
}

export interface ChatQuery {
  model: string;
  temperature: number;
  messages: ChatMessage[];
  max_tokens?: number;
  stream?: boolean;
}

export type ActionParams = {
  url?: string;
  query?: string;
  prompt?: string;
  input?: string;
  to_email?: string;
  subject?: string;
  body_markdown?: string;
  data?: AgChartOptions["data"];
  series?: AgChartOptionsSeries;
};

export type ActionResult = {
  organic?: Source[];
  error?: string;
  imageURL?: string;
  videoURL?: string;
  description?: string[];
  sent?: boolean;
  data?: any[];
};

export type ActionCall = {
  params: ActionParams;
  result: ActionResult;
};

export type ActionCalls = {
  [callID: string]: ActionCall[];
};

export interface Source {
  title: string;
  link: string;
  snippet: string;
}
