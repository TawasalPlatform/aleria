from api.chat.tools.get_webtext import get_webtext
from playwright.async_api import async_playwright


import asyncio


async def summarize_search_v2(query: str, links: list):
    try:
        if not links:
            return "No links provided."

        async with async_playwright() as p:
            browser = await p.chromium.launch(headless=True)
            tasks = [get_webtext(link, browser) for link in links]
            webtexts = await asyncio.gather(*tasks)
            webtexts = [text for text in webtexts if text is not None]
            await browser.close()

        if not webtexts:
            return "No content retrieved from links."
        return webtexts
        # print(webtexts)
        # CROP_LEN = 2000
        # if webtexts:
        #     cropped_texts = " [DOC SEP]".join(
        #         [
        #             tokenizer.decode(
        #                 tokenizer(
        #                     a).input_ids[:CROP_LEN], skip_special_tokens=True
        #             )
        #             for a in webtexts
        #         ]
        #     )
        # print("SEARCH_")
        # print(f"SEARCH pages used: {len(webtexts)}")
        # print(f"SEARCH return: {cropped_texts}")
        # return cropped_texts
        # print('TRYING TO RETURN ENGINE')
        # return engine.generate(f"{cropped_texts} summarize the key points relevant to '{query}'.",
        #                        SamplingParams(max_tokens=1024, temperature=0.1),
        #                        request_id=f"cmpl-{random_uuid()}")
    except Exception as e:
        print(f"{e} at SEARCH")
        return {"query": query, "links": links}