import Image from "next/image";

export const user_attachments = ({
  attachments,
}: {
  attachments: string[];
}) => {
  return (
    <div className="-mt-1 ml-auto flex items-center gap-2">
      {attachments?.map((attachment) => (
        <div className="rounded-3xl" key={attachment}>
          <Image
            className="rounded-xl"
            src={attachment}
            alt="requested_image"
            width={300}
            height={300}
          />
        </div>
      ))}
    </div>
  );
};
