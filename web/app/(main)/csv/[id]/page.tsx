import { getMe } from "@/app/actions";
import { LiteTablesBanner } from "@/components/banners/try-tables";
import { HeaderTitle } from "@/components/header-title";
import {
  getDocById,
  getUserSubscription,
  sanitizeForPostgres,
  StrippedDoc,
} from "@aleria/db";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import Table from "./table";

export const metadata: Metadata = {
  title: "csv",
};

export default async function CsvPage({ params }: { params: { id: string } }) {
  const user = await getMe();
  const sub = await getUserSubscription(user.id);

  if (sub === "lite") {
    return <LiteTablesBanner />;
  }

  const doc = await getDocById(params.id);
  const paths = [
    { title: `tables`, href: "/dataroom" },
    { title: sanitizeForPostgres(doc?.name) || "" },
  ];

  if (!doc) redirect("/feed");

  return (
    <section className="container pb-1 pt-1 md:px-4">
      <HeaderTitle paths={paths} className="mb-2" />

      <Table doc={doc as StrippedDoc} />
    </section>
  );
}
