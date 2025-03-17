import { UserData } from "@/app/onboarding/people/review/example";
import { Handle, Position } from "@xyflow/react";
import { memo } from "react";

export const UserNode = memo(function UserNode({
  data,
  isConnectable,
}: {
  data: UserData;
  isConnectable: boolean;
}) {
  return (
    <div className="bg-muted/60 rounded-xl px-3 py-2 text-center">
      <Handle
        type="target"
        position={Position.Left}
        onConnect={(params) => console.log("handle onConnect", params)}
        isConnectable={isConnectable}
      />
      <h4>{data.name}</h4>
      <h6 className="mb-2 text-xs font-semibold">{data.role}</h6>
      <h6 className="text-xs font-bold">{data.team}</h6>

      <Handle
        type="source"
        position={Position.Right}
        id="b"
        isConnectable={isConnectable}
      />
    </div>
  );
});
