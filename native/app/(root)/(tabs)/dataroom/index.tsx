import { FlatList, SafeAreaView, Text, View } from "react-native";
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
import { Progress } from "@/components/ui/progress";
import { transformToHierarchy } from "@/lib/dataroom/utils";
import { useTranslations } from "@/lib/i18n/provider";
import { Database, FolderPlus } from "@/lib/icons";
import { getSession } from "@/lib/session";
import { useSocketOn } from "@/socket/client";
import { useSettings } from "@/lib/settings-provider";
import { Chat, StrippedDoc, User } from "@aleria/db";
import { useEffect, useState } from "react";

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
  const t = useTranslations();
  // const searchParams = useSearchParams();
  // const params = new URLSearchParams(searchParams);

  const chatDoc = docList?.find(({ id }) => id === chat?.id);
  const { storage, subscription, storageLimit } = useSettings();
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

  function formatStorage(storage: number) {
    if (storage < 0) return `0 MB`;
    return storage > 500
      ? `${(storage / 1024).toFixed(2)} GB`
      : `${storage} MB`;
  }

  return (
    <>
      <View className="mb-2 flex w-full flex-row items-center justify-between px-3">
        <HeaderTitle
          paths={[
            {
              title: t.dataroom,
            },
          ]}
          className="flex-1"
        />
        <View className="flex flex-row gap-1">
          <Upload
            userId={user?.id}
            basePath={chatDoc?.filePath}
            chatId={chat?.id}
            disabled={(storage && storage < 0) as boolean}
          />

          {subscription !== "lite" && (
            <Button
              variant="ghost"
              size="icon"
              className="hover:bg-inherit"
              onPress={() => onCreateDatabase(chatDoc?.filePath, chatDoc?.id)}
            >
              <Database className="text-foreground" size={18} />
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            onPress={() => onCreateFolder(chatDoc?.filePath)}
            className="hover:bg-inherit"
          >
            <FolderPlus size={18} className="text-foreground sensitive-icon" />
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
                  <UserPlus2 size={16} /> {t.inviteNewPeople}
                </Button>
              </Collab>
            )} */}
        </View>
      </View>
      <View className="w-full flex-1 pb-4">
        <View className="bg-background top-0 z-10">
          <View className="mb-2 flex flex-col gap-2 px-3">
            <AddLink folder={chatDoc} onIngestUrls={onIngestUrls} />
            {/* {docList.length > 0 && <Search />} */}
          </View>
        </View>

        {subscription && storage && storageLimit && (
          <View className="my-2 flex-row items-center gap-2 px-3">
            <Progress
              className="text-primary flex-1"
              value={((storageLimit - storage) / storageLimit) * 100}
            />
            <Text className="text-foreground">
              {formatStorage(storage)} left
            </Text>
          </View>
        )}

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

  useSocketOn("dataroom_uploaded", async () => {
    setDocs((await getDocs()) || []);
  });

  return (
    <SafeAreaView className="bg-background flex-1">
      <DragndropContextProvider>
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
      </DragndropContextProvider>
    </SafeAreaView>
  );
}
