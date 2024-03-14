from api.supabase.client import client


def get_doc_ids(agent_id: str):
    knowledge = (
        client()
        .from_("agents")
        .select("knowledge")
        .eq("id", agent_id)
        .single()
        .execute()
    ).data["knowledge"]

    return list(map(lambda x: x["doc_id"], knowledge))
