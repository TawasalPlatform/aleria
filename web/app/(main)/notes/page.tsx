import { TryFeedBanner } from "@/components/banners/try-feed";

export default async function Chat() {
  return (
    <div className="animate-fadeIn hidden h-full grow items-center justify-center md:flex md:h-[calc(100vh-40px)] md:basis-3/4">
      <TryFeedBanner />
    </div>
  );
}
