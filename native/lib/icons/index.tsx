import {
  AlertCircle,
  Calendar,
  CalendarCheck,
  ChartNoAxesGantt,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleIcon,
  Cloud,
  Copy,
  Database,
  Eye,
  EyeOff,
  File,
  FileIcon,
  Folder,
  FolderOpen,
  FolderPlus,
  FunctionSquare,
  GalleryHorizontalEnd,
  GemIcon,
  Hammer,
  Image,
  Link,
  Link2,
  Loader2,
  LucideIcon,
  LucideProps,
  Mail,
  Mic,
  MicOff,
  PauseIcon,
  Pen,
  Pencil,
  Phone,
  PhoneOff,
  Play,
  Plus,
  Podcast,
  RefreshCcw,
  RefreshCw,
  Send,
  Star,
  StarOff,
  Table2,
  Trash2,
  Undo2,
  UploadIcon,
  User,
  User2,
  UserCheck2,
  UserPlus,
  UserPlus2,
  X,
  Zap,
} from "lucide-react-native";
import { ReactElement } from "react";
import { I18nManager } from "react-native";
import { iconWithClassName } from "./iconWithClassName";

iconWithClassName(ChevronDown);
iconWithClassName(ChevronUp);
iconWithClassName(Check);
iconWithClassName(CircleIcon);
iconWithClassName(Database);
iconWithClassName(FolderPlus);
iconWithClassName(Pen);
iconWithClassName(X);
iconWithClassName(Loader2);
iconWithClassName(RefreshCcw);
iconWithClassName(UploadIcon);
iconWithClassName(Plus);
iconWithClassName(RefreshCw);
iconWithClassName(Cloud);
iconWithClassName(File);
iconWithClassName(Folder);
iconWithClassName(FolderOpen);
iconWithClassName(Link);
iconWithClassName(Table2);
iconWithClassName(FunctionSquare);
iconWithClassName(AlertCircle);
iconWithClassName(ChevronRight);
iconWithClassName(Hammer);
iconWithClassName(Image);
iconWithClassName(UserCheck2);
iconWithClassName(UserPlus);
iconWithClassName(Calendar);
iconWithClassName(Send);
iconWithClassName(PauseIcon);
iconWithClassName(Play);
iconWithClassName(Phone);
iconWithClassName(PhoneOff);
iconWithClassName(UserPlus2);
iconWithClassName(Link2);
iconWithClassName(StarOff);
iconWithClassName(Star);
iconWithClassName(ChevronLeft);
iconWithClassName(User);
iconWithClassName(User2);
iconWithClassName(Pencil);
iconWithClassName(GemIcon);
iconWithClassName(Copy);
iconWithClassName(MicOff);
iconWithClassName(Mic);
iconWithClassName(FileIcon);
iconWithClassName(CalendarCheck);
iconWithClassName(Mail);
iconWithClassName(Trash2);
iconWithClassName(Undo2);
iconWithClassName(Podcast);
iconWithClassName(GalleryHorizontalEnd);
iconWithClassName(ChartNoAxesGantt);
iconWithClassName(Eye);
iconWithClassName(EyeOff);
iconWithClassName(Zap);

export const ChevronForward: Icon = (props: LucideProps) =>
  I18nManager.isRTL ? <ChevronLeft {...props} /> : <ChevronRight {...props} />;

export const ChevronBackwards: Icon = (props: LucideProps) =>
  I18nManager.isRTL ? <ChevronRight {...props} /> : <ChevronLeft {...props} />;

export {
  AlertCircle,
  Calendar,
  CalendarCheck,
  ChartNoAxesGantt,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleIcon,
  Cloud,
  Copy,
  Database,
  Eye,
  EyeOff,
  File,
  FileIcon,
  Folder,
  FolderOpen,
  FolderPlus,
  FunctionSquare,
  GalleryHorizontalEnd,
  GemIcon,
  Hammer,
  Image,
  Link,
  Link2,
  Loader2,
  Mail,
  Mic,
  MicOff,
  PauseIcon,
  Pen,
  Pencil,
  Phone,
  PhoneOff,
  Play,
  Plus,
  Podcast,
  RefreshCcw,
  RefreshCw,
  Send,
  Star,
  StarOff,
  Table2,
  Trash2,
  Undo2,
  UploadIcon,
  User,
  User2,
  UserCheck2,
  UserPlus,
  UserPlus2,
  X,
  Zap,
} from "lucide-react-native";

export { LucideProps } from "lucide-react-native";
export type Icon = ((props: LucideProps) => ReactElement) | LucideIcon;
