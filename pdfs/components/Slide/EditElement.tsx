import { ReactNode, useState } from "react";
import { Pencil, X } from "lucide-react";

export const EditElement = ({ children }: ReactNode) => {
  const [isHovered, setIsHovered] = useState<boolean>(false);

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative px-2 flex hover:border border-purple w-full grow items-center justify-center min-h-[250px] max-h-[250px] overflow-scroll"
    >
      {children}
      {isHovered &&
				<div className="absolute top-2 right-2 flex gap-2">
					<Pencil size={16} />
					<X size={16} />
				</div>
      }
    </div>
  )
}