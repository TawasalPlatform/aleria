import Image from "next/image";

import logo from "@/app/logo.png";

export default function Chat() {
  return (
    <section>
      <Image
        src={logo}
        width={1024 / 6}
        height={768 / 6}
        alt="logo"
        className="text-center mx-auto mt-72"
      />
    </section>
  );
}
