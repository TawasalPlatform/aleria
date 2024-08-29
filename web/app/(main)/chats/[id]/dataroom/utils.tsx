import { type StrippedDoc } from "@aleria/db";

export interface DocNode {
  doc: StrippedDoc;
  children?: DocNode[];
}

export function transformToHierarchyByParent(docs: StrippedDoc[]): DocNode[] {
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

export function transformToHierarchy(
  docs: StrippedDoc[],
  chatId?: string | undefined,
): DocNode[] {
  const roots: DocNode[] = [];
  const processedPaths = new Set<string>();

  docs.sort((a, b) => {
    if (a.kind === b.kind) {
      return b.filePath.length - a.filePath.length;
    }
    return a.kind === "folder" ? -1 : 1;
  });

  const parseChildren = (parentPath: string): DocNode[] => {
    const childrenNodes: DocNode[] = [];

    docs.forEach((doc) => {
      if (
        doc.filePath.startsWith(`${parentPath}/`) &&
        !processedPaths.has(doc.filePath)
      ) {
        processedPaths.add(doc.filePath);
        if (doc.kind === "folder") {
          const folderNode: DocNode = {
            doc,
            children: parseChildren(doc.filePath),
          };
          childrenNodes.push(folderNode);
        } else {
          const childNode: DocNode = {
            doc,
            children: [],
          };
          childrenNodes.push(childNode);
        }
      }
    });

    return childrenNodes;
  };

  docs.forEach((doc) => {
    if (
      (!doc.filePath.includes("/") || chatId) &&
      !processedPaths.has(doc.filePath)
    ) {
      processedPaths.add(doc.filePath);
      const rootNode: DocNode = {
        doc,
        children: doc.kind === "folder" ? parseChildren(doc.filePath) : [],
      };
      roots.push(rootNode);
    }
  });

  docs.forEach((doc) => {
    if (doc.kind === "url" && !processedPaths.has(doc.filePath)) {
      console.log(doc.filePath);
      processedPaths.add(doc.filePath);
      const rootNode: DocNode = {
        doc,
        children: [],
      };
      roots.push(rootNode);
    }
  });

  return roots;
}

export function parseHierarchy(hierarchy: DocNode[]) {
  function parseNode(node: DocNode) {
    const { doc, children } = node;
    let result = `- ${doc.kind} ${doc.name}`;

    if (children && children.length > 0) {
      const childrenStrings = children.map(parseNode).join("\n");
      result += ` with children:\n${childrenStrings}`;
    }

    return result;
  }

  return hierarchy.map(parseNode).join("\n");
}
