"use client";

import { Card, CardHeader } from "@/components/ui/card";
import { useConfigs } from "@/store/configContext";

export default function Chat() {
  const { configs } = useConfigs();

  return (
    <div className="w-full py-24 mx-auto px-4 grid grid-flow-col auto-cols-max gap-2">
      {configs.map(({ name }) => (
        <Card>
          <CardHeader>{name}</CardHeader>
        </Card>
      ))}
    </div>
  );
}
