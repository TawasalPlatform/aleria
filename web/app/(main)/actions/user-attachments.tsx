import Image from "next/image";

export const UserAttachments = ({ attachments }: { attachments: string[] }) => {
  return (
    <div className="ml-auto flex items-center gap-2 px-1 pt-2">
      <div className="rounded-3xl">
        <Image
          className="rounded-xl"
          src={`http://localhost:4444/images/${encodeURIComponent(attachments[0])}`}
          alt="requested_image"
          width={300}
          height={300}
        />
      </div>
    </div>
  );
};
