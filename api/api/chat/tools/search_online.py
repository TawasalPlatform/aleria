from pydantic import BaseModel, HttpUrl
from serpapi import GoogleSearch


from typing import List

searchToken = "56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0"


class SearchResult(BaseModel):
    position: int
    link: HttpUrl
    title: str
    snippet: str

    def get_prompt(self):
        return (
            f"Snippet: {self.snippet}\nTitle: {self.title}\nPosition: {self.position}"
        )


async def search_online(query: str) -> List:
    """
    Searches data online based on user query. Costs money.
    Only use if you dont know answer or user asks for something online, lately (2024 year) or nieche thing you dont know.
    query (str): The query string for online search.
    Returns:
        str: search result
    """
    search = GoogleSearch(
        {
            "api_key": searchToken,
            "q": query,
        }
    ).get_dict()
    sr = [SearchResult(**a) for a in search["organic_results"]]
    return sr


async def search_online_headlines(query: str) -> str:
    """
    Searches data online via serpapi.
    query (str): The query to search online.
    Returns:
        str: dict containing organic_results, top_stories and knowledge graph.
    """
    search = GoogleSearch(
        {
            "api_key": searchToken,
            "q": query,
        }
    ).get_dict()
    try:
        search_organic = search.get("organic_results")
        if search_organic:
            search_organic = [
                {
                    "title": a.get("title"),
                    "snippet": a.get("snippet"),
                    "link": a.get("link"),
                }
                for a in search_organic
            ]

        search_top_stories = search.get("top_stories")
        if search_top_stories:
            search_top_stories = [
                {
                    "title": a.get("title"),
                    "snippet": a.get("snippet"),
                    "link": a.get("link"),
                }
                for a in search_top_stories
            ]

        kg = search.get("knowledge_graph")
        if kg:
            knowledge = {
                "type": kg.get("type", ""),
                "stock_price": kg.get("stock_price", ""),
                "description": kg.get("description", ""),
                "founders": kg.get("founders", ""),
                "headquarters": kg.get("headquarters", ""),
                "born": kg.get("born", ""),
            }
            if knowledge:
                knowledge = {k: v for k, v in knowledge.items() if v}
        else:
            knowledge = ""

        context = {
            "organic": search_organic,
            "top_stories": search_top_stories,
            "knowledge": knowledge,
        }
        # print(context)
        return context
    except Exception as e:
        print("SEARCH FAILED")
        print(e)
        return "[SEARCH FAILED]"
