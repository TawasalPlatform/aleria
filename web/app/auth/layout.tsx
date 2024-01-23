import { Toaster } from "@/components/ui/toaster";

export default function RootLayout({ children }: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-center p-20">
      {children}
      <Toaster />
    </div>
  );
}