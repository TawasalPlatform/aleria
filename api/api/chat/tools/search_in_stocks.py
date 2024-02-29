from typing import Optional
import requests


async def search_in_stocks(index_name: str) -> Optional[dict]:
    """
    Retrieves JSON data related to stock market indices, stocks, and exchanges based on the provided ticker.
    However, only has access to UAE stocks. If user asks about USA or EU stocks its better to search online.
    index_name (str): Ticker of stock to retrieve info.
    Returns:
        Optional[dict]: A dictionary containing the JSON data if the query is successful; otherwise, None if an error occurs or if the query does not match any data.
    """
    headers = {"authorization": "Fake 1234"}
    url = f"https://stocks.tawasal.ae/search?input={index_name}"
    try:
        response = requests.get(url, headers=headers)
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException:
        return None
    except (KeyError, TypeError):
        return None
