import aleria from "@/public/aleria-bg.svg";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getMe } from "./actions";

export default async function Home() {
  const user = await getMe();

  if (user) {
    const team = user?.settings.selectedTeamId;
    if (team) {
      redirect(`/${team}/workflows`);
    } else {
      redirect(`/onboarding`);
    }
  }

  return (
    <main className="flex flex-col items-center overflow-x-hidden bg-[#000] pb-20">
      <Image
        src={aleria}
        alt="background"
        quality={100}
        style={{
          width: "120vw",
          height: "auto",
          minWidth: "140vw",
        }}
      />
      <h2 className="mx-4 my-7 text-4xl text-white md:mx-auto md:my-4 md:max-w-[44rem] md:text-3xl">
        <span className="text-primary">aleria</span> is built to be executive
        c-level ai <br />
        <br />
        <span className="text-primary">aleria</span> is operational system
        designed to be whole layer of your organisation, take all data (really
        big data) and events and make actions or even plan and execute by
        herself
        <br />
        <br />
        <span className="text-primary">aleria</span> is not limited to one user
        or chat but embraces sharing and collaborative working in your team
        <br />
        <br />
        if you have an orb in mind — you got{" "}
        <span className="text-primary">aleria</span> <br /> <br />
        more to come, we are building, will be detailed later
        <br />
        <br />
        <Link
          href={"/auth/sign-up"}
          className="text-primary border-primary border-b"
        >
          sign&nbsp;up&nbsp;today
        </Link>
        , will approve in a few days, depends on&nbsp;your domain
        <br />
        <br />
        or{" "}
        <Link
          href={"/auth/sign-in"}
          className="text-primary border-primary border-b"
        >
          login
        </Link>{" "}
        if you already have access
      </h2>
    </main>
  );
}
