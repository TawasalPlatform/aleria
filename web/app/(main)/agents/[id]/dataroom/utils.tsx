import { DocNode } from "@/app/(main)/agents/[id]/dataroom/document-list";
import { StrippedDoc } from "@aleria/db";

export function transformToHierarchy(docs: StrippedDoc[]): DocNode[] {
  const map: { [key: string]: DocNode } = {};
  const roots: DocNode[] = [];

  docs.forEach((doc) => {
    const node: DocNode = { doc: { ...doc }, children: [] };
    map[doc.id] = node;
  });

  docs.forEach((doc) => {
    if (doc.parentDocId) {
      const parentNode = map[doc.parentDocId];
      if (parentNode) {
        parentNode.children?.push(map[doc.id]);
      }
    } else {
      roots.push(map[doc.id]);
    }
  });

  return roots;
}
