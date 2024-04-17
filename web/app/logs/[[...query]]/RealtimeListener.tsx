// "use client";
// import { Badge } from "@/components/ui/badge";
// import { createClient } from "@/supabase/client";
// import { useEffect } from "react";
// import {useLogQuery} from "./useLogQuery";

// export default function LogsRealtimeListener() {
//   const query = useLogQuery();
//   useEffect(() => {
//     console.log("router", { query });
//     const channel = createClient()
//       .channel("logs")
//       .on(
//         "postgres_changes",
//         { event: "INSERT", schema: "public", table: "logs" },
//         () => {
//           console.log("new log arrived");
//           query.replace("till", new Date().toISOString());
//         },
//       )
//       .subscribe();
//     return () => {
//       channel.unsubscribe();
//     };
//   }, [query]);

//   return <Badge>Realtime enabled</Badge>;
// }
