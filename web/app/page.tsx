"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { useConfigs } from "@/store/configContext";
import { useRouter } from "next/navigation";

export default function Chat() {
  const router = useRouter();
  const { configs, dispatch } = useConfigs();

  return (
    <div className="w-full py-10  mx-auto px-4 flex flex-wrap gap-2">
      {configs.map(({ name, description, id }) => (
        <Card
          onClick={() => router.push(`/chat/${id}`)}
          key={id}
          className="basis-[150px] cursor-pointer hover:-translate-y-1 transition-transform"
        >
          <CardHeader className="text-xl font-bold flex justify-between">
            {name}
          </CardHeader>

          <CardContent>{description}</CardContent>
        </Card>
      ))}
    </div>
  );
}
