import { FlatList, SafeAreaView, ScrollView, View } from "react-native";

// import Search from "@/app/(main)/dataroom/search";
// import { Collab } from "@/components/collab";
import {
  createDatabase,
  createFolder,
  deleteDoc,
  getDocs,
  ingestUrls,
  moveDoc,
  moveFolder,
  refreshDatabase,
  renameDoc,
} from "@/app/dataroom/actions";
import { AddLink } from "@/components/dataroom/add-link";
import {
  Drag,
  DragndropContextProvider,
} from "@/components/dataroom/dnd-context";
import { SourceItem } from "@/components/dataroom/source-item";
import { Upload } from "@/components/dataroom/upload";
import { HeaderTitle } from "@/components/header-title";
import { Button } from "@/components/ui/button";
import { transformToHierarchy } from "@/lib/dataroom/utils";
import { getSession } from "@/lib/session";
import { Chat, StrippedDoc, User } from "@aleria/db";
import { Database, FolderPlus } from "lucide-react-native";
import { useEffect, useState } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

type Props = {
  docList: StrippedDoc[];
  onCreateFolder: (path?: string) => void;
  onDeleteDoc: (docId: string) => void;
  onIngestUrls: (urls: string[], path?: string) => void;
  onRenameDoc: (name: string, docId: string) => void;
  onMoveDoc: (docId: string, docName: string | null, path: string) => void;
  onMoveFolder: (docId: string, docName: string | null, path: string) => void;
  onCreateDatabase: (path?: string, chatId?: string | null) => void;
  onRefreshDatabase: (docId: string) => void;
  chat?: Chat;
  user?: User;
};

function DocList({
  docList,
  chat,
  user,
  onCreateFolder,
  onDeleteDoc,
  onIngestUrls,
  onRenameDoc,
  onMoveDoc,
  onMoveFolder,
  onCreateDatabase,
  onRefreshDatabase,
}: Props) {
  // const searchParams = useSearchParams();
  // const params = new URLSearchParams(searchParams);

  const chatDoc = docList?.find(({ id }) => id === chat?.id);
  // const folderContent = chat?.id
  //   ? docList.filter(({ id }) => id !== chat?.id)
  //   : docList;

  // const filteredDocs = () => {
  //  const search = params.get("search")?.toLowerCase();
  //   if (search) {
  //     return folderContent.filter(({ name }) =>
  //       name?.toLowerCase()?.includes(search),
  //     );
  //   } else {
  //     return folderContent;
  //   }
  // };

  return (
    <>
      <View className="mb-2 flex w-full flex-row items-center justify-between px-3">
        <HeaderTitle
          paths={[
            {
              title: "dataroom",
            },
          ]}
          className="flex-1"
        />
        <View className="flex flex-row gap-1">
          <Upload
            userId={user?.id}
            basePath={chatDoc?.filePath}
            chatId={chat?.id}
          />

          <Button
            variant="ghost"
            size="icon"
            className="hover:text-primary hover:bg-inherit"
            onPress={() => onCreateDatabase(chatDoc?.filePath, chatDoc?.id)}
          >
            <Database stroke="#000" size={18} />
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onPress={() => onCreateFolder(chatDoc?.filePath)}
            className="hover:text-primary hover:bg-inherit"
          >
            <FolderPlus size={18} stroke="#000" className="sensitive-icon" />
          </Button>

          {/* {chatDoc?.id && chat?.usersToChats && user?.id === chat.userId && (
              <Collab
                owner={user}
                users={chat.usersToChats}
                chat={chat}
                asChild
              >
                <Button
                  size="sm"
                  variant="secondary"
                  className="h-6 w-7 rounded-full hover:bg-transparent hover:text-blue-500"
                >
                  <UserPlus2 size={16} /> invite new people
                </Button>
              </Collab>
            )} */}
        </View>
      </View>
      <View className="w-full pb-4">
        <View className="bg-background top-0 z-10">
          <View className="mb-2 flex flex-col gap-2">
            <AddLink folder={chatDoc} onIngestUrls={onIngestUrls} />
            {/* {docList.length > 0 && <Search />} */}
          </View>
        </View>

        <FlatList
          data={transformToHierarchy(
            docList.map((doc) => ({
              ...doc,
            })),
          )}
          renderItem={({ item, index }) => {
            return (
              <SourceItem
                key={index}
                node={item}
                chatId={chat?.id}
                userId={user?.id}
                onDeleteDoc={onDeleteDoc}
                onRenameDoc={onRenameDoc}
                onMoveFolder={onMoveFolder}
                onMoveDoc={onMoveDoc}
                onRefreshDatabase={onRefreshDatabase}
              />
            );
          }}
          contentContainerClassName="px-3"
        />
      </View>
    </>
  );
}

export default function HomeScreen() {
  const [docs, setDocs] = useState<StrippedDoc[]>([]);
  const session = getSession();

  //fix to suspense
  useEffect(() => {
    const loadDocs = async () => {
      const data = (await getDocs()) || [];
      setDocs(data);
    };

    loadDocs();
  }, []);

  const handleDeleteDoc = async (docId: string) => {
    await deleteDoc(docId);
    setDocs((current) => current?.filter((doc) => doc.id !== docId));
  };

  const handleCreateFolder = async (path?: string) => {
    const newFolder = await createFolder(path);
    if (newFolder) {
      setDocs((current) => [...current, newFolder]);
    }
  };

  const handleRenameDoc = async (name: string, docId: string) => {
    const updatedDoc = await renameDoc(name, docId);
    if (updatedDoc) {
      setDocs((current) =>
        current?.map((doc) => (doc.id === docId ? updatedDoc : doc)),
      );
    }
  };

  const handleMoveDoc = async (
    docId: string,
    docName: string | null,
    path: string,
  ) => {
    await moveDoc(docId, path);
    setDocs((current) =>
      current?.map((doc) =>
        doc.id === docId ? { ...doc, filePath: `${path}/${docName}` } : doc,
      ),
    );
  };

  const handleMoveFolder = async (
    docId: string,
    docName: string | null,
    path: string,
  ) => {
    await moveFolder(docId, path);
    setDocs((current) =>
      current?.map((doc) =>
        doc.id === docId ? { ...doc, filePath: `${path}/${docName}` } : doc,
      ),
    );
  };

  const handleIngestUrls = async (urls: string[], path?: string) => {
    const ingestedUrls = (await ingestUrls(urls, path)) || [];
    if (urls) {
      setDocs((current) => [...current, ...ingestedUrls]);
    }
  };

  const handleCreateDatabase = async (
    path?: string,
    chatId?: string | null,
  ) => {
    const createdDb = await createDatabase(path, chatId);
    if (createdDb) {
      setDocs((current) => [...current, createdDb]);
    }
  };

  const handleRefreshDatabase = async (docId: string) => {
    await refreshDatabase(docId);
  };

  return (
    <SafeAreaView className="bg-background flex-1">
      <GestureHandlerRootView style={{ flex: 1 }}>
        <DragndropContextProvider>
          <ScrollView className="flex-1">
            <DocList
              docList={docs}
              onCreateFolder={handleCreateFolder}
              user={session?.user}
              onDeleteDoc={handleDeleteDoc}
              onIngestUrls={handleIngestUrls}
              onRenameDoc={handleRenameDoc}
              onMoveDoc={handleMoveDoc}
              onMoveFolder={handleMoveFolder}
              onCreateDatabase={handleCreateDatabase}
              onRefreshDatabase={handleRefreshDatabase}
            />
            <Drag />
          </ScrollView>
        </DragndropContextProvider>
      </GestureHandlerRootView>
    </SafeAreaView>
  );
}
