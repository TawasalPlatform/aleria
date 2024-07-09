import { User } from "@/types/common";
import "next-auth";
import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: DefaultSession["user"] &
      User & { roles: string[] } & { accessToken: string };
  }
}
