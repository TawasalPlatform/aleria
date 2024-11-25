import { PropsWithChildren } from "react";

export const metadata = {
  title: "books",
};

export default function BooksLayout({ children }: PropsWithChildren) {
  return children;
}
