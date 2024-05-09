export type TreeNode = {
  isFile: boolean;
  path: string;
  children?: { [key: string]: TreeNode };
};

export function createTree(paths: string[]): TreeNode {
  const root: TreeNode = { isFile: false, path: "", children: {} };

  paths.forEach((path) => {
    const parts = path.split("/");
    let current = root;

    parts.forEach((part, index) => {
      const isFile = index === parts.length - 1;
      const accumulatedPath = parts.slice(0, index + 1).join("/");

      if (!current.children) {
        current.children = {};
      }

      if (!current.children[part]) {
        current.children[part] = {
          isFile,
          path: accumulatedPath,
          ...(isFile ? {} : { children: {} }),
        };
      }

      current = current.children[part];
    });
  });

  return root;
}

export const removeKeys = (obj: any, keys: string[]): any =>
  obj !== Object(obj)
    ? obj
    : Array.isArray(obj)
      ? obj.map((item) => removeKeys(item, keys))
      : Object.keys(obj)
          .filter((k) => !keys.includes(k))
          .reduce(
            (acc, x) => Object.assign(acc, { [x]: removeKeys(obj[x], keys) }),
            {},
          );
