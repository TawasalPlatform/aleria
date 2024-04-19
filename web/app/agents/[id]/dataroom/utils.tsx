import { DocNode, ExtendedDoc } from "@/app/agents/[id]/docs/tree/page";

export function transformToHierarchy(docs: ExtendedDoc[]): DocNode[] {
  const map: { [key: string]: DocNode } = {};
  const roots: DocNode[] = [];

  // First pass: create a map of nodes and initialize children
  docs.forEach((doc) => {
    const node: DocNode = { doc: { ...doc }, children: [] };
    map[doc.id] = node;
  });

  // Second pass: assign children to their parents and build paths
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
