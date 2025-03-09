import Image from "next/image";

export const user_attachments = ({
  attachments,
}: {
  attachments: string[];
}) => {
  return (
    <div className="-mb-2 -mt-1 ms-auto flex items-center gap-2">
      {attachments?.map((attachment) => (
        <div className="rounded-3xl" key={attachment}>
          <Image
            className="rounded-xl"
            src={attachment}
            alt="image"
            width={300}
            height={300}
          />
        </div>
      ))}
    </div>
  );
};
