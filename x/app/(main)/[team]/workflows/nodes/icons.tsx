import { actionsDef, triggersDef } from "@aleria/db/x";
import {
  BookOpen,
  CalendarClock,
  CalendarClockIcon,
  CalendarDays,
  FileSearch,
  FileStack,
  Link,
  MailboxIcon,
  MailPlus,
  MessageSquareMoreIcon,
  PlusCircle,
  ScanEye,
  SearchIcon,
  Sigma,
  WebhookIcon,
} from "lucide-react";

export const icons: Record<
  keyof typeof actionsDef | keyof typeof triggersDef,
  React.JSX.Element
> = {
  completion: <MessageSquareMoreIcon />,
  draft_email: <MailPlus />,
  generate_image: <PlusCircle />,
  get_calendar_events: <CalendarDays />,
  get_current_precise_time: <CalendarClock />,
  list_files: <FileStack />,
  load_url: <Link />,
  retrieve_by_pages: <BookOpen />,
  retrieve: <FileSearch />,
  search: <SearchIcon />,
  send_email: <MailPlus />,
  vision: <ScanEye />,
  wolfram: <Sigma />,

  trigger_cron: <CalendarClockIcon />,
  trigger_webhook: <WebhookIcon />,
  trigger_outlook: <MailboxIcon />,
};
