import Image from "next/image";

export const UserAttachments = ({ attachments }: { attachments: string[] }) => {
  return (
    <div className="-mt-1 ml-auto flex items-center gap-2">
      <div className="rounded-3xl">
        <Image
          className="rounded-xl"
          src={`${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${encodeURIComponent(attachments[0])}`}
          alt="requested_image"
          width={300}
          height={300}
        />
      </div>
    </div>
  );
};
