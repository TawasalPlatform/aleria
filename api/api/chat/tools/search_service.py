import concurrent.futures
import hashlib
import json
import os
import pickle
import re
import requests
import time
import traceback
import urllib.parse as en
import warnings
from datetime import datetime, timedelta

from injector import singleton
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from transformers import pipeline
from unstructured.partition.html import partition_html
import nltk
import numpy as np
import selenium.common.exceptions
import torch
import undetected_chromedriver as uc
from serpapi import GoogleSearch, BingSearch, YandexSearch
from zenrows import ZenRowsClient

headers = {"User-Agent": "Googlebot/2.1 (+http://www.google.com/bot.html)"}
timeout = 10

blocked = [
    "Please verify you are a human",
    "We've detected unusual activity from your computer network",
    "Sorry, you have been blocked",
    "Please enable JS and disable any ad blocker",
]

nltk.download("averaged_perceptron_tagger")


def cache_file(url):
    sha256_hash = hashlib.sha256(url.encode()).hexdigest()
    return "/tmp/{}.cache".format(sha256_hash)


@singleton
class SearchService:
    def __init__(self, mock=False):
        self.mock = mock

    def cache_content(self, url, content):
        with open(cache_file(url), "w") as f:
            f.write(content)

    def reopen_content(self, url):
        file = cache_file(url)
        if os.path.exists(file):
            with open(file, "r") as f:
                return f.read()
        else:
            return None

    def fetch_url_raw(self, url, timeout):
        print("process_url: " + url)
        start_time = time.time()
        result = ""
        try:
            result = requests.get(url, headers=headers, timeout=timeout).text
        except Exception:
            traceback.print_exc()
            print(f"{url} err")
            pass
        print(
            f"Processed {url}: {len(result)} / {len(result)} {int((time.time()-start_time)*1000)} ms"
        )
        return result

    def fetch_url_chrome(self, url, timeout):
        print("process_url: " + url)
        start_time = time.time()
        result = ""
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                result = ""
                options = Options()
                options.page_load_strategy = "eager"
                options.add_argument("--headless")
                options.add_argument("--no-sandbox")
                options.add_argument("--verbose")
                options.add_argument("--headless")
                options.add_argument("--ignore-certificate-errors")
                options.add_argument("--disable-dev-shm-usage")
                options.add_argument("--disable-extensions")
                options.add_argument("--disable-gpu")
                # dr = webdriver.Chrome(options=options)
                dr = uc.Chrome(options=options, headless=True, user_multi_procs=True)
                dr.set_page_load_timeout(timeout)
                try:
                    dr.get(url)
                    response = dr.page_source
                    self.cache_content(url, response)
                    result = response
                except selenium.common.exceptions.TimeoutException:
                    result = ""
        except Exception:
            traceback.print_exc()
            print(f"{url} err")
            pass
        print(
            f"Processed {url}: {len(result)} / {len(result)} {int((time.time()-start_time)*1000)} ms"
        )
        return result

    def fetch_url_zenrows(self, url, timeout):
        print("process_url: " + url)
        start_time = time.time()
        result = ""
        try:
            client = ZenRowsClient("71cc9e2f32a036505ce5dc12f466ab43051abc39")
            params = {"js_render": "true"}
            response = client.get(url, params=params).text
        except Exception:
            traceback.print_exc()
            print(f"{url} err")
            pass
        print(
            f"Processed {url}: {len(result)} / {len(result)} {int((time.time()-start_time)*1000)} ms"
        )
        return result

    def fetch_url(self, url, timeout):
        # result = self.fetch_url_chrome(url=url, timeout=timeout)
        result = self.fetch_url_zenrows(url=url, timeout=timeout)
        if not result:
            result = self.fetch_url_raw(url=url, timeout=timeout)
        for s in blocked:
            if s in result:
                return ""
        return result

    def process_url(self, url, timeout):
        result = ""
        match self.reopen_content(url):
            case None:
                result = self.fetch_url(url, timeout)
            case s:
                result = s

        extract_text = ""
        for e in partition_html(text=result):
            stre = re.sub(r"\s+", " ", str(e))
            if len(stre) > 0:
                extract_text += stre
                extract_text += "\n"

        return extract_text, url

    def serpapi_search(self, engine, q, limit, offset):
        params = {
            "api_key": "56f86065b4ef67d084b618aca83a19620aecf972550c100d96ff0b8445938fa0",
            "q": q,
            "text": q,
            "num": limit,
            "count": limit,
            "start": offset,
            "first": offset,
            "p": offset,
        }
        if engine == "google_news":
            params["tbm"] = "nws"

        result = []
        if engine == "google" or engine == "google_news":
            result = GoogleSearch(params).get_dict()
        elif engine == "bing":
            result = BingSearch(params).get_dict()
        elif engine == "yandex":
            result = YandexSearch(params).get_dict()

        print("result:{}".format(result))
        if "organic_results" in result:
            return [item["link"] for item in result["organic_results"]]
        elif "news_results" in result:
            return [item["link"] for item in result["news_results"]]
        else:
            return []

    def google_search(self, query_phrase, limit):
        retries = 0
        offset = 0
        engine = "google"

        while True:
            if retries >= 10:
                return

            sort = "&sort=date-sdate:d:w"
            if (
                "today" in query_phrase
                or "latest" in query_phrase
                or "news" in query_phrase
            ):
                sort = "&sort=date-sdate:d:s"
                engine = "google_news"

            q = en.quote(query_phrase.strip(' "'))
            print("q:" + q)
            links = []

            try:
                start_wall_time = time.time()
                # url = (
                #     "https://www.googleapis.com/customsearch/v1?key=AIzaSyDPjFH40l_OUk7-MMnDxSS8Hbd6oscjxEY&cx=b266234e72b224c6e"
                #     + "&num="
                #     + str(limit)
                #     + "&start="
                #     + str(offset)
                #     + sort
                #     + "&q="
                #     + q
                # )
                # print("google search url: " + url)
                # response = requests.get(url)
                # print(response)
                # response_json = json.loads(response.text)
                if engine == "google":
                    links = self.serpapi_search(
                        engine=engine, q=q, limit=limit, offset=offset
                    )
                    print(
                        f"***** google search {int((time.time()-start_wall_time)*10)/10} sec"
                    )

                if len(links) == 0 and engine == "google":
                    engine = "google_news"
                    offset = 0
                if engine == "google_news":
                    links = self.serpapi_search(
                        engine=engine, q=q, limit=limit, offset=offset
                    )
                    print(
                        f"***** google_news search {int((time.time()-start_wall_time)*10)/10} sec"
                    )

                if len(links) == 0 and engine == "google_news":
                    engine = "bing"
                    offset = 0
                if engine == "bing":
                    links = self.serpapi_search(
                        engine=engine, q=q, limit=limit, offset=offset
                    )
                    print(
                        f"***** bing search {int((time.time()-start_wall_time)*10)/10} sec"
                    )

                if len(links) == 0 and engine == "bing":
                    engine = "yandex"
                    offset = 0
                if engine == "yandex":
                    links = self.serpapi_search(
                        engine=engine, q=q, limit=limit, offset=offset
                    )
                    print(
                        f"***** yandex search {int((time.time()-start_wall_time)*10)/10} sec"
                    )

                if len(links) == 0:
                    return
            except:
                traceback.print_exc()
                return

            offset += len(links)

            for link in links:
                yield link.lstrip().rstrip()

            retries += 1

    def mock_search(self):
        urls = [
            "https://www.cop28.com/en/",
            "https://unfccc.int/cop28",
            "https://www.bbc.com/news/science-environment-67508331",
            "https://twitter.com/cop28_uae?lang=en",
            "https://www.uae-embassy.org/discover-uae/climate-energy/cop28",
            "https://www.youtube.com/channel/UCiR4Z7eOC1dUnyWXstXLQ3g",
            "https://sdg.iisd.org/events/2023-un-climate-change-conference-unfccc-cop-28/",
            "https://www.who.int/publications/m/item/cop28-uae-declaration-on-climate-and-health",
            "https://www.linkedin.com/company/cop28uaeofficial",
            "https://www.prnewswire.com/in/news-releases/cop28-presidency-announces-us4-5-billion-uae-finance-initiative-to-unlock-africas-clean-energy-potential-301917499.html",
        ]
        for url in urls:
            yield url

    def search(self, query: str, limit: int):
        search_results = []
        if self.mock:
            search_results = self.mock_search()
        else:
            search_results = self.google_search(query, limit)

        print(search_results)
        results = []

        with concurrent.futures.ThreadPoolExecutor(max_workers=limit) as executor:
            while len(results) < limit:
                urls = [next(search_results) for _ in range(limit - len(results))]

                in_process = []

                for url in urls:
                    print("link: {}".format(url))
                    future = executor.submit(self.process_url, url, timeout)
                    in_process.append(future)

                while len(in_process) != 0:
                    for future in in_process:
                        if future.done():
                            content, url = future.result()
                            if len(content) > 0:
                                results.append({"url": url, "content": content})
                            in_process.remove(future)

            executor.shutdown(wait=False)

            return results


if __name__ == "__main__":
    nltk.download("punkt")

    search_service = SearchService(mock=False)
    for item in search_service.search(
        query='"nvidia news updates january 2024"', limit=4
    ):
        print(item)

# from openai import OpenAI

# current_date = datetime.now().strftime("%B %d, %Y")
# yesterday = datetime.now() - timedelta(days=1)

# client = OpenAI(base_url="https://aleria2.stage.twl.ae/v1", api_key="notoken")
# completion = client.chat.completions.create(
#     model="mistralai/Mixtral-8x7B-Instruct-v0.1",
#     messages=[
#       {
#   			"role": "user",
#   			"content": "Previous Questions:\n- Who is the president of France?\n\nCurrent Question: What about Mexico?",
#   		},
#   		{
#   			"role": "assistant",
#   			"content": "President of Mexico",
#   		},
#   		{
#   			"role": "user",
#   			"content": "Previous questions:\n- When is the next formula 1 grand prix?\n\nCurrent Question: Where is it being hosted ?",
#   		},
#   		{
#   			"role": "assistant",
#   			"content": "location of next formula 1 grand prix",
#   		},
#   		{
#   			"role": "user",
#   			"content": "Current Question: What type of printhead does the Epson F2270 DTG printer use?",
#   		},
#   		{
#   			"role": "assistant",
#   			"content": "Epson F2270 DTG printer printhead",
#   		},
#   		{ "role": "user", "content": "What is the current weather in Paris ?" },
#   		{ "role": "assistant", "content": f"weather in Paris" },
#       { "role": "user", "content": f"You are tasked with generating web search queries. Give me an appropriate query to answer my question for google search. Answer with only the query. My current question: news on nvidia" },
#     ],
#     temperature=0.1,
# )
# print(completion)

# import torch.nn.functional as F
# from torch import Tensor
# from transformers import AutoTokenizer, AutoModel

# def average_pool(last_hidden_states: Tensor,
#                  attention_mask: Tensor) -> Tensor:
#     last_hidden = last_hidden_states.masked_fill(~attention_mask[..., None].bool(), 0.0)
#     return last_hidden.sum(dim=1) / attention_mask.sum(dim=1)[..., None]

# input_texts = [
#     "what is the capital of China?",
#     "how to implement quick sort in python?",
#     "Beijing",
#     "sorting algorithms"
# ]

# tokenizer = AutoTokenizer.from_pretrained("thenlper/gte-small")
# model = AutoModel.from_pretrained("thenlper/gte-small")

# # Tokenize the input texts
# batch_dict = tokenizer(input_texts, max_length=512, padding=True, truncation=True, return_tensors='pt')

# outputs = model(**batch_dict)
# embeddings = average_pool(outputs.last_hidden_state, batch_dict['attention_mask'])

# # (Optionally) normalize embeddings
# embeddings = F.normalize(embeddings, p=2, dim=1)
# scores = (embeddings[:1] @ embeddings[1:].T) * 100
# print(scores.tolist())

# !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!
# pipeline_instance = pipeline("feature-extraction", model="thenlper/gte-small")

# # def inner_product(tensor1, tensor2):
# #     return 1.0 - np.dot(tensor1, tensor2)
# def inner_product(tensor1, tensor2):
#     tensor1_flat = tensor1.flatten()
#     tensor2_flat = tensor2.flatten()
#     return 1.0 - np.dot(tensor1_flat, tensor2_flat)

# MAX_SEQ_LEN = 512

# def find_similar_sentences(query, sentences, top_k=5):
#     input_data = [query] + sentences

#     output = pipeline_instance(input_data, padding=True, truncation=True, max_length=MAX_SEQ_LEN, return_tensors="np", pooling="mean")

#     query_tensor = output[0]
#     sentences_tensors = output[1:]

#     distances_from_query = [
#         {"distance": inner_product(query_tensor, sentence_tensor), "index": index}
#         for index, sentence_tensor in enumerate(sentences_tensors)
#     ]

#     distances_from_query.sort(key=lambda x: x["distance"])

#     return [item["index"] for item in distances_from_query[:top_k]]

# print(find_similar_sentences(query="ihc", sentences = ["IHC company UAE", "Tesla", "International Holding Company: IHC", "International Humanitarian City", "International Holding Co PJSC IHC:UH - Abu Dhabi"]))
