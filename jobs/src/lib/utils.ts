import { Readable } from "stream";

export type Document = {
  object: unknown;
  doc_id: string;
  doc_metadata: {
    file_name: string;
    [key: string]: unknown;
  };
};

export function safeParseJson(jsonString: string) {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error while parsing JSON:", error);
    return null; // or return an empty object: {}
  }
}

export function filterDocumentsByFileName(
  data: Document[],
  fileName: string,
): string[] {
  return data
    .filter(
      (item) =>
        item.object === "ingest.document" &&
        item.doc_metadata &&
        item.doc_metadata.file_name === fileName,
    )
    .map((item) => item.doc_id);
}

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

export function bufferToStream(buffer: Buffer) {
  let offset = 0;

  const stream = new Readable({
    read(size) {
      if (offset >= buffer.length) {
        this.push(null); // Indicates end of stream
        return;
      }

      const chunkSize = Math.min(size, buffer.length - offset);
      const chunk = buffer.subarray(offset, offset + chunkSize);
      this.push(chunk);
      offset += chunkSize;
    },
  });

  return stream;
}

export function bytesToMb(bytes: number | undefined) {
  if (bytes) {
    return Math.ceil(Number((bytes / (1024 * 1024)).toFixed(2)));
  }
}

export function validateData(
  rows: any[],
  schema: { [key: string]: string },
): string | null {
  function isValidDate(value: string): boolean {
    const datePattern =
      /(\b[A-Za-z]+) (\d{1,2}), (\d{4}), (\d{1,2}:\d{2} [AP]M\b)/;
    return datePattern.test(value);
  }

  function isValidNumeric(value: any): boolean {
    return !isNaN(Number(value)) && isFinite(Number(value));
  }

  function isValidBoolean(value: any): boolean {
    return typeof value === "boolean";
  }

  function isValidText(value: any): boolean {
    return typeof value === "string";
  }

  const typeCheckers: { [key: string]: (value: any) => boolean } = {
    text: isValidText,
    numeric: isValidNumeric,
    date: isValidDate,
    boolean: isValidBoolean,
  };

  for (let row_index = 0; row_index < rows.length; row_index++) {
    const row = rows[row_index];
    for (const columnName in schema) {
      const columnType = schema[columnName];
      const value = row[columnName];

      if (value === null || value === undefined) {
        continue; // Skip if value is null or undefined
      }

      const checker = typeCheckers[columnType];
      if (!checker(value)) {
        return `value ${value} of row ${row_index} in column ${columnName}, cannot be casted to type ${columnType}`;
      }
    }
  }

  return null; // Return null if no errors are found
}
