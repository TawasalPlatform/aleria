import { Search } from "lucide-react";

export const ChatLoadingState = ({ children }) => {
  return (
    <div className="flex items-center gap-2">
      <Search size={14} />
      <p className="text-blue-800">{children}</p>
    </div>
  )
}