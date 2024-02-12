export type ContentNode<T = ListType | ElementType> = {
  id?: string;
  content?: T;
};

export type ListType = {
  direction?: "row" | "col";
  children?: {
    size?: number; // flex grow
    node?: ContentNode<any>;
  }[];
};

export type ElementType = {
  className?: string;
  type?: "text" | "image" | "video" | "heading";
  value?: string;
};
