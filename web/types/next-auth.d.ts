import { User } from "@aleria/db";
import "next-auth";
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    accessToken: string;
    user: DefaultSession["user"] &
      User & { roles: string[] } & { accessToken: string };
  }
}
