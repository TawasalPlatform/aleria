"server only";

import { api } from "@/api-client";
import { Team, User, usersToTeams } from "@aleria/db";

export async function getTeam() {
  try {
    const response = await api().teams[":id?"].$get({
      param: { id: undefined },
    });
    if (response.ok) {
      const team = await response.json();

      //fixme this type should become ExtendedTeam its better and in api
      return team as Team & {
        users: (typeof usersToTeams.$inferSelect & User)[];
      };
    }
  } catch (error) {
    console.error("Failed to fetch team:", error);
    return null;
  }
}
