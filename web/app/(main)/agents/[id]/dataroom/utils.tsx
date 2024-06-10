import "server-only";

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

// export function transformToHierarchy(docs: StrippedDoc[]): DocNode[] {
//   const map: { [key: string]: DocNode } = {};
//   const roots: DocNode[] = [];
//   const folderMap: { [key: string]: DocNode } = {};

//   // Function to get or create a folder node
//   const getOrCreateFolderNode = (path: string): DocNode | undefined => {
//     let currentPath = "";
//     let currentNode: DocNode | undefined;

//     // Skip the first segment (user ID) of the path
//     const pathSegments = path.split("/").slice(1); // Remove the user ID part

//     for (const segment of pathSegments) {
//       currentPath += segment + "/";
//       if (!folderMap[currentPath]) {
//         const folderNode: DocNode = {
//           doc: {
//             id: currentPath, // Use path as ID for simplicity; adjust as needed
//             name: segment,
//             kind: "folder", // Ensure this is explicitly marked as a folder
//             etag: null,
//             versionId: null,
//             runId: null,
//             userId: null,
//             parentDocId: currentNode ? currentNode.doc.id : null,
//             summary: null,
//             rawData: null,
//             filePath: currentPath,
//             createdAt: "",
//           },
//           children: [],
//         };
//         folderMap[currentPath] = folderNode;
//         if (currentNode) {
//           currentNode.children?.push(folderNode);
//         } else {
//           roots.push(folderNode);
//         }
//       }
//       currentNode = folderMap[currentPath];
//     }

//     return currentNode;
//   };

//   docs.forEach((doc) => {
//     const node: DocNode = { doc: { ...doc }, children: [] };
//     map[doc.id] = node;

//     // Determine the parent folder path, ignoring the user ID part
//     const parentFolderPath = doc.filePath.substring(
//       doc.filePath.indexOf("/", doc.filePath.indexOf("/") + 1),
//     );

//     // Only attempt to find or create a parent folder node if the document is not a folder itself
//     if (doc.kind !== "folder") {
//       const parentNode = getOrCreateFolderNode(parentFolderPath);
//       if (parentNode) {
//         parentNode.children?.push(node);
//       }
//     } else {
//       // If the document is a folder, add it directly to the roots if it has no parent
//       if (!doc.parentDocId || !map[doc.parentDocId]) {
//         roots.push(node);
//       }
//     }
//   });

//   return roots;
// }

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
            rawData: null,
            filePath: currentPath,
            createdAt: "",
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
      const node: DocNode = { doc: { ...doc }, children: [] };
      map[doc.id] = node;

      // Find or create parent folder node based on filePath
      const parentFolderPath = doc.filePath.substring(
        0,
        doc.filePath.lastIndexOf("/"),
      );
      const parentNode = getOrCreateFolderNode(parentFolderPath);

      // Add document node to the parent folder node
      parentNode.children?.push(node);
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
