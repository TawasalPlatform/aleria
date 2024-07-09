import { agents, logs, users, workspaces, type Message } from "@aleria/db";
import {
  type AgCartesianChartOptions,
  type AgHierarchyChartOptions,
  type AgPolarChartOptions,
  type AgTopologyChartOptions,
} from "ag-charts-community";

export type { Message } from "@aleria/db";

export type Agent = typeof agents.$inferSelect;
export type Workspace = typeof workspaces.$inferSelect;

export type User = typeof users.$inferSelect;

export type Log = typeof logs.$inferSelect & { extra: any };

export type AgChartOptionsSeries =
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

export interface Source {
  title: string;
  link: string;
  snippet: string;
}

export type Socket = {
  on: (event: string, cb: (payload: any) => void) => void;
};

export type GroupedMessages = {
  date: string;
  messages: Message[];
}[];

export type GroupedHistories = {
  userId: string;
  messages: Message[];
}[];
