import Image from "next/image";

export const UserAttachments = ({ attachments }: { attachments: string[] }) => {
  return (
    <div className="-mt-1 ml-auto flex items-center gap-2">
      {attachments.map((attachment) => (
        <div className="rounded-3xl" key={attachment}>
          <Image
            className="rounded-xl"
            src={`${process.env.NEXT_PUBLIC_JOBS_API_URL}/images/${encodeURIComponent(attachment)}`}
            alt="requested_image"
            width={300}
            height={300}
          />
        </div>
      ))}
    </div>
  );
};
