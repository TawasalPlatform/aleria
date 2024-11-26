import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent } from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { DocNode } from "@/lib/dataroom/utils";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Pen,
  Plus,
  RefreshCw,
  X,
} from "@/lib/icons";
import { cn } from "@/lib/utils";
import { Href, Link } from "expo-router";
import { sortBy } from "lodash";
import { useRef, useState } from "react";
import { Animated, Text, TouchableOpacity, View } from "react-native";
import {
  GestureHandlerRootView,
  Swipeable,
} from "react-native-gesture-handler";
import { DragndropEndPoint, DragndropStartPoint } from "./dnd-context";
import { Icon } from "./doc-icon";

type Props = {
  node: DocNode;
  chatId?: string;
  userId?: string;
  preview?: boolean;
  active?: boolean;
  onDeleteDoc?: (docId: string) => void;
  onRenameDoc?: (name: string, docId: string) => void;
  onMoveDoc?: (docId: string, docName: string | null, path: string) => void;
  onMoveFolder?: (docId: string, docName: string | null, path: string) => void;
  onRefreshDatabase?: (docId: string) => void;
  onSetDocActive?: (docId: string, active: boolean) => void;
  onSetFolderActive?: (docId: string, active: boolean) => void;
};

function File({
  node,
  chatId,
  userId,
  preview,
  active,
  onDeleteDoc,
  onRenameDoc,
  onRefreshDatabase,
  onSetDocActive,
}: Props) {
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [updatedName, setName] = useState<string>("");
  const { doc } = node;
  const swipeableRef = useRef<Swipeable>(null);

  async function updateName() {
    if (updatedName && updatedName !== doc.name && onRenameDoc) {
      onRenameDoc(updatedName, doc.id);
    }
    setIsEditing(false);
  }

  const handleEdit = () => {
    setIsEditing(true);
    swipeableRef.current?.close();
  };

  const handleDelete = () => {
    onDeleteDoc && onDeleteDoc(doc.id);
    swipeableRef.current?.close();
  };

  const handleRefresh = () => {
    onRefreshDatabase && onRefreshDatabase(doc.id);
    swipeableRef.current?.close();
  };

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: "clamp",
    });

    return (
      <View className="flex flex-row">
        {doc.userId === userId && (
          <>
            {!preview && (
              <TouchableOpacity
                onPress={handleEdit}
                className="justify-center bg-blue-500 px-4"
              >
                <Animated.View style={{ transform: [{ scale }] }}>
                  <Pen className="text-white" size={24} />
                </Animated.View>
              </TouchableOpacity>
            )}

            {!preview && !isShared && (
              <TouchableOpacity
                onPress={handleDelete}
                className="justify-center bg-red-500 px-4"
              >
                <Animated.View style={{ transform: [{ scale }] }}>
                  <X className="text-white" size={24} />
                </Animated.View>
              </TouchableOpacity>
            )}

            {doc.kind === "sqlconnection" && (
              <TouchableOpacity
                onPress={handleRefresh}
                className="justify-center bg-yellow-500 px-4"
              >
                <Animated.View style={{ transform: [{ scale }] }}>
                  <RefreshCw className="text-white" size={24} />
                </Animated.View>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    );
  };

  const ext = doc?.name && doc.name.split(".")[-1]?.toLowerCase();
  const withoutExt = doc?.name && ext ? doc.name.split(ext).join("") : doc.name;
  const isShared = userId !== doc.userId;
  const reducedName =
    doc.name && doc?.name?.length > 30
      ? `${doc.name?.slice(0, 30)}..`
      : doc.name;

  return (
    doc.name && (
      <DragndropStartPoint data={{ node }}>
        <GestureHandlerRootView>
          <Swipeable
            ref={swipeableRef}
            renderRightActions={renderRightActions}
            rightThreshold={40}
            friction={2}
          >
            <View
              className={cn(
                "bg-background group flex justify-between rounded-md",
              )}
            >
              <View className="flex w-full items-center">
                {isEditing ? (
                  <View className="h-12 flex-row items-center gap-2 px-1">
                    <View className="pt-[2]">
                      <Icon kind={doc.kind} runId={doc.runId} />
                    </View>
                    <Input
                      defaultValue={
                        doc.kind === "file" ? withoutExt! : doc?.name
                      }
                      onChangeText={(text) => setName(text)}
                      autoFocus
                      className="bg-muted/50 flex-1 rounded-md border-0 border-transparent px-0 text-lg leading-[1] ring-0 focus:border-transparent focus:ring-0"
                    />
                    <Button
                      size="icon"
                      variant="ghost"
                      onPress={updateName}
                      className="h-7 w-7"
                    >
                      <Check size={18} stroke="#9999A1" />
                    </Button>
                  </View>
                ) : (
                  <View className="flex h-12 w-full flex-row justify-between px-1 pt-[2]">
                    <View className="flex-row items-center gap-2">
                      <Icon kind={doc.kind} runId={doc.runId} />
                      <Text className="text-foreground text-lg">
                        {reducedName}
                      </Text>
                    </View>
                    {preview && (
                      <View className="flex flex-row items-center gap-2">
                        {preview && !active && chatId && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="hover:text-primary h-7 w-7 rounded-full hover:bg-transparent"
                            onPress={() =>
                              onSetDocActive && onSetDocActive(doc.id, true)
                            }
                          >
                            <Plus size={18} stroke="#9999A1" />
                          </Button>
                        )}

                        {preview && active && chatId && (
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-7 w-7 rounded-full hover:bg-transparent hover:text-red-500"
                            onPress={() =>
                              onSetDocActive && onSetDocActive(doc.id, false)
                            }
                          >
                            <X size={18} stroke="#9999A1" />
                          </Button>
                        )}
                      </View>
                    )}
                  </View>
                )}
              </View>
            </View>
          </Swipeable>
        </GestureHandlerRootView>
      </DragndropStartPoint>
      //   {!!doc.summary && (
      //     <PopoverContent
      //       className="relative max-h-96 overflow-scroll md:w-[28rem]"
      //       align="start"
      //     >
      //       {/* <Markdown
      //         className="whitespace-pre-wrap"
      //         remarkPlugins={[remarkGfm]}
      //       >
      //         {doc.summary}
      //       </Markdown> */}

      //       <Button
      //         className="hover:text-primary bg-card hover:bg-card absolute right-0 top-2"
      //         size="icon"
      //         variant="ghost"
      //         //   onPress={async () => await copyToClipboard(doc.summary!)}
      //       >
      //         <Copy size={16} stroke="#9999A1"/>
      //       </Button>
      //     </PopoverContent>
      //   )}
      // </Popover>
    )
  );
}

function Folder({
  node,
  chatId,
  userId,
  preview,
  active,
  onDeleteDoc,
  onRenameDoc,
  onMoveDoc,
  onMoveFolder,
  onRefreshDatabase,
  onSetFolderActive,
  onSetDocActive,
}: Props) {
  const { doc } = node;
  const swipeableRef = useRef<Swipeable>(null);
  const [open, setOpen] = useState<boolean>(false);
  const [updatedName, setName] = useState<string>("");
  const [isEditing, setIsEditing] = useState<boolean>(false);

  async function updateName() {
    if (updatedName && updatedName !== doc.name && onRenameDoc) {
      onRenameDoc(updatedName, doc.id);
    }
    setIsEditing(false);
  }

  const handleEdit = () => {
    setIsEditing(true);
    swipeableRef.current?.close();
  };

  const handleDelete = () => {
    onDeleteDoc && onDeleteDoc(doc.id);
    swipeableRef.current?.close();
  };

  const isShared = userId !== doc.userId;
  const reducedName =
    doc.name && doc?.name?.length > 30
      ? `${doc.name?.slice(0, 30)}..`
      : doc.name;

  const renderRightActions = (
    progress: Animated.AnimatedInterpolation<number>,
    dragX: Animated.AnimatedInterpolation<number>,
  ) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: "clamp",
    });

    return (
      <View className="flex flex-row">
        {!isShared && (
          <>
            {!preview && (
              <TouchableOpacity
                onPress={handleEdit}
                className="justify-center bg-blue-500 px-4"
              >
                <Animated.View style={{ transform: [{ scale }] }}>
                  <Pen className="text-white" size={24} />
                </Animated.View>
              </TouchableOpacity>
            )}

            {!preview && (
              <TouchableOpacity
                onPress={handleDelete}
                className="justify-center bg-red-500 px-4"
              >
                <Animated.View style={{ transform: [{ scale }] }}>
                  <X className="text-white" size={24} />
                </Animated.View>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    );
  };

  return (
    doc.name && (
      <DragndropStartPoint data={{ node }}>
        <DragndropEndPoint
          onDrop={(data) => {
            if (!preview) {
              return data.node.doc.kind === "folder"
                ? onMoveFolder &&
                    onMoveFolder(
                      data.node.doc.id,
                      data.node.doc.name,
                      doc.filePath,
                    )
                : onMoveDoc &&
                    onMoveDoc(
                      data.node.doc.id,
                      data.node.doc.name,
                      doc.filePath,
                    );
            }
          }}
        >
          <Collapsible open={open} onOpenChange={setOpen}>
            <GestureHandlerRootView>
              <Swipeable
                ref={swipeableRef}
                renderRightActions={renderRightActions}
                rightThreshold={40}
                friction={2}
              >
                <View
                  className={cn(
                    "hover:bg-muted/50 hover:text-primary bg-background flex-row justify-between rounded-md",
                  )}
                >
                  <View className="flex w-full items-center">
                    {isEditing ? (
                      <View className="h-12 flex-row items-center gap-2 px-1">
                        <View className="pt-[2]">
                          <Icon kind={doc.kind} runId={doc.runId} />
                        </View>
                        <Input
                          defaultValue={doc.name!}
                          onChangeText={(text) => setName(text)}
                          autoFocus
                          className="bg-muted/50 flex-1 rounded-md border-0 border-transparent px-0 text-lg leading-[1] ring-0 focus:border-transparent focus:ring-0"
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          onPress={updateName}
                        >
                          <Check size={18} stroke="#9999A1" />
                        </Button>
                      </View>
                    ) : (
                      <View className="flex h-12 w-full flex-row justify-between px-1 pt-[2]">
                        <View className="flex-row items-center gap-2">
                          <Icon
                            kind={doc.kind}
                            runId={doc.runId}
                            isOpen={open}
                          />
                          <Link
                            href={
                              `/dataroom/${doc.id}` as Href<string | object>
                            }
                          >
                            <Text className="text-foreground text-lg">
                              {reducedName}
                            </Text>
                          </Link>
                        </View>
                        <View className="flex flex-row items-center gap-2">
                          {/* {isShared && (
                          <Badge
                            className="mx-1 font-normal md:visible"
                            variant="outline"
                          >
                            <Text>shared</Text>
                          </Badge>
                        )} */}
                          {preview && (
                            <>
                              {!active && chatId && (
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="hover:text-primary h-7 w-7 rounded-full hover:bg-transparent"
                                  onPress={() =>
                                    onSetFolderActive &&
                                    onSetFolderActive(doc.id, true)
                                  }
                                >
                                  <Plus size={18} stroke="#9999A1" />
                                </Button>
                              )}

                              {active && chatId && (
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="h-7 w-7 rounded-full hover:bg-transparent hover:text-red-500"
                                  onPress={() =>
                                    onSetFolderActive &&
                                    onSetFolderActive(doc.id, false)
                                  }
                                >
                                  <X size={18} stroke="#9999A1" />
                                </Button>
                              )}
                            </>
                          )}
                          <Button
                            onPress={() => !isEditing && setOpen(!open)}
                            className="h-7 w-7 rounded-full hover:bg-transparent"
                            variant="ghost"
                            size="icon"
                          >
                            {open ? (
                              <ChevronUp size={16} stroke="#9999A1" />
                            ) : (
                              <ChevronDown size={16} stroke="#9999A1" />
                            )}
                          </Button>
                        </View>
                      </View>
                    )}
                  </View>
                </View>
              </Swipeable>
            </GestureHandlerRootView>

            <CollapsibleContent className="pl-4">
              {node.children &&
                node.children.length > 0 &&
                sortBy(node.children, [
                  function (children) {
                    const name = children?.doc?.name || "0";
                    return Number(name.split(" ")[0]);
                  },
                ]).map((childNode, index) => (
                  <SourceItem
                    key={index}
                    node={childNode}
                    chatId={chatId}
                    userId={userId}
                    preview={preview}
                    active={active}
                    onDeleteDoc={onDeleteDoc}
                    onRenameDoc={onRenameDoc}
                    onMoveDoc={onMoveDoc}
                    onMoveFolder={onMoveFolder}
                    onRefreshDatabase={onRefreshDatabase}
                    onSetDocActive={onSetDocActive}
                    onSetFolderActive={onSetFolderActive}
                  />
                ))}
            </CollapsibleContent>
          </Collapsible>
        </DragndropEndPoint>
      </DragndropStartPoint>
    )
  );
}

export function SourceItem({
  node,
  chatId,
  userId,
  preview,
  active,
  onDeleteDoc,
  onRenameDoc,
  onMoveDoc,
  onMoveFolder,
  onRefreshDatabase,
  onSetDocActive,
  onSetFolderActive,
}: Props) {
  const { doc } = node;
  switch (doc.kind) {
    case "file":
    case "url":
    case "sqltable":
    case "sqlconnection":
    case "email_attachment":
      return (
        <File
          node={node}
          chatId={chatId}
          userId={userId}
          preview={preview}
          active={active}
          onDeleteDoc={onDeleteDoc}
          onRenameDoc={onRenameDoc}
          onMoveDoc={onMoveDoc}
          onMoveFolder={onMoveFolder}
          onRefreshDatabase={onRefreshDatabase}
          onSetDocActive={onSetDocActive}
        />
      );
    case "folder":
      return (
        <Folder
          node={node}
          chatId={chatId}
          userId={userId}
          preview={preview}
          active={active}
          onDeleteDoc={onDeleteDoc}
          onRenameDoc={onRenameDoc}
          onMoveDoc={onMoveDoc}
          onMoveFolder={onMoveFolder}
          onRefreshDatabase={onRefreshDatabase}
          onSetFolderActive={onSetFolderActive}
          onSetDocActive={onSetDocActive}
        />
      );
    case "chunk":
    case null:
      return;
  }
}
