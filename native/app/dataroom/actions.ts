import { api } from "@/lib/hono-client";
import { StrippedDoc } from "@aleria/db";

export async function getDocs(): Promise<StrippedDoc[] | undefined> {
  try {
    const res = await api().docs.$get({});
    const data = await res.json();
    return data.docs;
  } catch (error) {
    console.log("failed to fetch docs: ", error);
  }
}

export async function deleteDoc(docId: string) {
  try {
    const res = await api().docs[":docId"].$delete({ param: { docId } });
    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
  } catch (error) {
    console.log("failed to delete doc", error);
  }
}

export async function createFolder(path?: string) {
  try {
    const res = await api().docs.$post({ json: { path } });

    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
    const data = await res.json();
    return data?.newFolder;
  } catch (error) {
    console.log("failed to create folder", error);
  }
}

export async function renameDoc(name: string, docId: string) {
  try {
    const res = await api().docs.rename.$put({
      json: { name, docId },
    });
    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
    const data = await res.json();
    return data?.updatedDoc;
  } catch (error) {
    console.log("failed to edit doc name", error);
  }
}

export async function moveDoc(docId: string, path: string) {
  try {
    const res = await api().docs.doc[":docId"].move.$put({
      param: { docId },
      json: { path },
    });
    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
  } catch (error) {
    console.log("failed to move doc", error);
  }
}

export async function moveFolder(folderId: string, path: string) {
  try {
    const res = await api().docs.folder[":folderId"].move.$put({
      param: { folderId },
      json: { path },
    });
    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
  } catch (error) {
    console.log("failed to move folder", error);
  }
}

export async function ingestUrls(urls: string[], path?: string) {
  try {
    const res = await api().docs.urls.$post({
      json: { urls, path },
    });
    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
    const data = await res.json();
    return data?.ingestedUrls;
  } catch (error) {
    console.log("failed to ingest urls", error);
  }
}

export async function createDatabase(
  path?: string,
  chatId?: string | null,
): Promise<StrippedDoc | undefined> {
  try {
    const res = await api().docs.database.$post({
      json: { path, chatId },
    });
    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
    const data = await res.json();
    return data?.createdDb;
  } catch (error) {
    console.log("failed to create db connection", error);
  }
}

export async function refreshDatabase(docId: string) {
  try {
    const res = await api().docs.doc[":docId"].refresh.$put({
      param: { docId },
    });
    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
  } catch (error) {
    console.log("failed to refresh db connection", error);
  }
}

export async function setDocActive(
  docId: string,
  chatId: string,
  active: boolean,
) {
  try {
    const res = await api().docs.doc[":docId"].active.$put({
      param: { docId },
      json: { chatId, active },
    });
    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
    const data = await res.json();
    return data.doc;
  } catch (error) {
    console.log("failed to set doc active", error);
  }
}

export async function setFolderActive(
  docId: string,
  chatId: string,
  active: boolean,
) {
  try {
    const res = await api().docs.folder[":folderId"].active.$put({
      param: { folderId: docId },
      json: { chatId, active },
    });
    if (!res.ok) {
      throw new Error(`hono error: ${res.status}`);
    }
    const data = await res.json();
    return data.docs;
  } catch (error) {
    console.log("failed to set folder active", error);
  }
}
