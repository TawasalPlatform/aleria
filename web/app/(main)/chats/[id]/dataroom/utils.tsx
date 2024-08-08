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
  chatId: string | undefined,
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

  return roots;
}

export function transformToHierarchyByPath(docs: StrippedDoc[]): DocNode[] {
  const map: { [key: string]: DocNode } = {};
  const roots: DocNode[] = [];
  const folderMap: { [key: string]: DocNode } = {};

  // Function to get or create a folder node
  const getOrCreateFolderNode = (
    path: string,
    folder: StrippedDoc | undefined,
  ): DocNode => {
    let currentPath = "";
    let currentNode: DocNode | undefined;

    path.split("/").forEach((segment) => {
      currentPath += segment + "/";
      if (!folderMap[currentPath] && folder) {
        const folderNode: DocNode = {
          doc: {
            id: folder?.id,
            name: folder?.name,
            kind: "folder",
            etag: folder?.etag,
            versionId: folder?.versionId,
            runId: folder?.runId,
            userId: folder?.userId,
            parentDocId: folder?.parentDocId,
            summary: folder?.summary,
            filePath: folder?.filePath,
            createdAt: "",
            updatedAt: "",
          },
          children: [],
        };
        folderMap[currentPath] = folderNode;
        if (currentNode) {
          currentNode.children?.push(folderNode);
        } else {
          roots.push(folderNode);
        }
      }
      currentNode = folderMap[currentPath];
    });

    return currentNode!;
  };

  // First loop: Process all documents except chunks
  docs.forEach((doc) => {
    if (doc.kind === "file") {
      const node: DocNode = {
        doc: { ...doc },
        children: [],
      };
      map[doc.id] = node;

      // Find or create parent folder node based on filePath
      const parentFolderPath = doc.filePath.substring(
        0,
        doc.filePath.lastIndexOf("/"),
      );

      if (parentFolderPath) {
        const folder = docs.find(
          (d) => d.filePath === parentFolderPath && d.kind === "folder",
        );
        const parentNode = getOrCreateFolderNode(parentFolderPath, folder);
        parentNode?.children?.push(node);
      } else {
        roots.push(node);
      }

      // Add document node to the parent folder node
    }
  });

  // Second loop: Handle documents of kind "chunk" UPD: we do not display chunks anymore so its not used now
  docs.forEach((doc) => {
    if (doc.kind === "chunk" && doc.parentDocId) {
      const node: DocNode = { doc: { ...doc }, children: [] };
      map[doc.id] = node;

      // Find parent node by parentDocId
      const parentNode = map[doc.parentDocId];
      if (parentNode) {
        parentNode.children?.push(node);
      }
    }
  });

  docs.forEach((doc) => {
    if (doc.kind === "url") {
      const node: DocNode = { doc: { ...doc }, children: [] };
      map[doc.id] = node;

      roots.push(node);
    }
  });

  docs.forEach((doc) => {
    if (doc.kind === "folder") {
      const node: DocNode = { doc: { ...doc }, children: [] };
      map[doc.id] = node;

      if (!roots.some((root) => root.doc.id === node.doc.id)) {
        roots.push(node);
      }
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
