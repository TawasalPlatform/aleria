import { DocNode } from "@/lib/dataroom/utils";
import {
  Children,
  ReactNode,
  cloneElement,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Animated, LayoutRectangle, Pressable, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { Rect } from "react-native-safe-area-context";
import { Icon } from "./doc-icon";

export type Data = { node: DocNode };

interface DragndropContextType {
  data?: Data;
  pos: {
    x: Animated.Value;
    y: Animated.Value;
  };
  dropPos?: {
    x: number;
    y: number;
  };
  dragging: boolean;
  onDragStart: (data: Data) => void;
  onDragEnd: (pos: { x: number; y: number }) => void;
}

export const DragndropContext = createContext<DragndropContextType>(
  {} as DragndropContextType,
);

export const DragndropContextProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [data, setData] = useState<Data>();
  const [dragging, setDragging] = useState(false);
  const [dropPos, setDropPos] = useState<DragndropContextType["dropPos"]>();
  const pos = useRef({
    x: new Animated.Value(0),
    y: new Animated.Value(0),
  }).current;

  const onDragStart = useCallback<DragndropContextType["onDragStart"]>(
    (data) => {
      setData(data);
      setDragging(true);
    },
    [],
  );
  const onDragEnd = useCallback<DragndropContextType["onDragEnd"]>((pos) => {
    setDropPos(pos);
    setDragging(false);
  }, []);

  const value = {
    data,
    pos,
    dropPos,
    dragging,
    onDragStart,
    onDragEnd,
  };

  return (
    <DragndropContext.Provider value={value}>
      {children}
    </DragndropContext.Provider>
  );
};

export function useDragndrop() {
  return useContext(DragndropContext);
}

export const DragndropStartPoint = ({
  children,
  data,
}: {
  children: ReactNode;
  data: Data;
}) => {
  const { pos, onDragStart, onDragEnd } = useDragndrop();
  const dragGesture = Gesture.Pan()
    .onStart(() => {
      onDragStart(data);
    })
    .onUpdate((e: any) => {
      const { absoluteX, absoluteY } = e;
      pos.x.setValue(absoluteX);
      pos.y.setValue(absoluteY);
    })
    .onEnd(() => {
      const convert = (value: Animated.Value) => Number(JSON.stringify(value));
      onDragEnd({ x: convert(pos.x), y: convert(pos.y) });
    })
    .activateAfterLongPress(500)
    .runOnJS(true);

  return <GestureDetector gesture={dragGesture}>{children}</GestureDetector>;
};

export const DragndropEndPoint = ({
  children,
  onDrop,
}: {
  children: ReactNode;
  onDrop?: (data: Data) => void;
}) => {
  const { dropPos, data } = useDragndrop();
  const [rect, setRect] = useState<Rect>();

  useEffect(() => {
    if (!dropPos || !rect || !onDrop || !data) return;

    const x2 = rect.x + rect.width;
    const y2 = rect.y + rect.height;

    if (
      dropPos.x >= rect.x &&
      dropPos.x <= x2 &&
      dropPos.y >= rect.y &&
      dropPos.y <= y2
    ) {
      onDrop(data);
    }
  }, [dropPos]);

  const newChildren = Children.map(children, (child: any) =>
    cloneElement(child, {
      onLayout: (evt: any) => {
        evt.target.measure(
          (
            _x: number,
            _y: number,
            width: number,
            height: number,
            pageX: number,
            pageY: number,
          ) => {
            setRect({ x: pageX, y: pageY, width, height });
          },
        );
      },
    }),
  );

  return newChildren;
};

export const DragndropDragContent = ({ children }: { children: ReactNode }) => {
  const { pos, dragging } = useDragndrop();
  const [contentLayout, setContentLayout] = useState<LayoutRectangle>();

  if (!dragging) return null;

  return (
    <Animated.View
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        zIndex: 1000,
      }}
    >
      <View
        onLayout={(layout) => setContentLayout(layout.nativeEvent.layout)}
        style={{
          transform: [
            {
              translateX: -((contentLayout?.width ?? 0) / 2),
            },
            {
              translateY: -((contentLayout?.height ?? 0) / 2),
            },
          ],
        }}
      >
        <Pressable>{children}</Pressable>
      </View>
    </Animated.View>
  );
};

export function Drag() {
  const { data } = useDragndrop();
  if (data?.node) {
    return (
      <DragndropDragContent>
        <View className="flex flex-row items-center gap-2">
          <Icon kind={data.node.doc.kind} />
          <Text className="text-foreground line-clamp-1">
            <Text>{data.node.doc.name}</Text>
          </Text>
        </View>
      </DragndropDragContent>
    );
  }
}
