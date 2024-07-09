import { DocNode } from "@/app/(main)/agents/[id]/dataroom/document-list";
import { StrippedDoc } from "@aleria/db";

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

export function transformToHierarchyByPath(docs: StrippedDoc[]): DocNode[] {
  const map: { [key: string]: DocNode } = {};
  const roots: DocNode[] = [];
  const folderMap: { [key: string]: DocNode } = {};

  // Function to get or create a folder node
  const getOrCreateFolderNode = (path: string): DocNode => {
    let currentPath = "";
    let currentNode: DocNode | undefined;

    path.split("/").forEach((segment) => {
      currentPath += segment + "/";
      if (!folderMap[currentPath]) {
        const folderNode: DocNode = {
          doc: {
            id: currentPath, // Use path as ID for simplicity; adjust as needed
            name: segment,
            kind: "folder",
            etag: null,
            versionId: null,
            runId: null,
            userId: null,
            parentDocId: currentNode ? currentNode.doc.id : null,
            summary: null,
            filePath: currentPath,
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
    if (doc.kind !== "chunk") {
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
        const parentNode = getOrCreateFolderNode(parentFolderPath);
        parentNode.children?.push(node);
      } else {
        roots.push(node);
      }

      // Add document node to the parent folder node
    }
  });

  // Second loop: Handle documents of kind "chunk"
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

  return roots;
}
