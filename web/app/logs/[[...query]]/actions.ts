"use server";

import { explodeFilters } from "@/components/Logger/effects/utils";
import { createClient } from "@/supabase/server";

export async function getLogs(rawFilters?: string[]) {
  try {
    const query = createClient()
      .from("logs")
      .select("*")
      .order("id", { ascending: false })
      .limit(20);

    if (rawFilters?.length) {
      const filters = explodeFilters(rawFilters.map(decodeURIComponent));
      console.log("Exploded filters", filters);
      filters.forEach(([key, operator, value]) => {
        if (!value) return;

        switch (operator) {
          case "like":
            query.ilike(key, `%${value}%`);
            break;
          case "eq":
            query.eq(key, value);
            break;
          case "neq":
            query.neq(key, value);
            break;
          case "gte":
            query.gte(key, value);
            break;
          case "lte":
            query.lte(key, value);
            break;
        }
      });
    }

    const { data, error } = await query;
    if (error) {
      throw error;
    }
    if (data) {
      console.log("queried logs", data.length, query);
    }

    return data;
  } catch (err) {
    console.error("logs gathering failed", err);
    throw err;
  }
}
