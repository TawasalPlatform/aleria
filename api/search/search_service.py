import concurrent.futures
import json
import os
import re
import requests
import time
import traceback
import urllib.parse as en
import warnings

import nltk
import selenium.common.exceptions
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from unstructured.partition.html import partition_html

from injector import singleton

timeout = 10

options = Options()
options.page_load_strategy = "eager"
options.add_argument("--headless")
options.add_argument("--no-sandbox")
options.add_argument('--verbose')
options.add_argument('--headless')
options.add_argument('--ignore-certificate-errors')
options.add_argument('--disable-dev-shm-usage')
options.add_argument('--disable-extensions')
options.add_argument('--disable-gpu')

nltk.download('averaged_perceptron_tagger')

@singleton
class SearchService:
  def process_url(self, url, timeout):
    print("process_url: " + url)
    start_time = time.time()
    result = ""
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            result = ""
            dr = webdriver.Chrome(options=options)
            dr.set_page_load_timeout(timeout)
            try:
                dr.get(url)
                response = dr.page_source
                result = response
            except selenium.common.exceptions.TimeoutException:
                return "", url
    except Exception:
        traceback.print_exc()
        print(f"{url} err")
        pass
    print(f"Processed {url}: {len(result)} / {len(result)} {int((time.time()-start_time)*1000)} ms")

    extract_text = ''
    for e in partition_html(text=result):
        stre = re.sub(r'\s+', ' ', str(e))
        if len(stre) > 0:
          extract_text += stre
          extract_text += "\n"

    return extract_text, url

  def google_search(self, query_phrase, limit):
    retries = 0
    offset = 0

    while True:
      if retries >= 10:
        return

      sort = "&sort=date-sdate:d:w"
      if "today" in query_phrase or "latest" in query_phrase or "news" in query_phrase:
          sort = "&sort=date-sdate:d:s"

      google_query = en.quote(query_phrase.strip(' "'))

      try:
          start_wall_time = time.time()
          url = (
              "https://www.googleapis.com/customsearch/v1?key=AIzaSyDnsLP-rDBcfCsfsbFbY8TE2kOSO0gp5i0&cx=f323bd2f197f44b18"
              + "&num="
              + str(limit)
              + "&start="
              + str(offset)
              + sort
              + "&q="
              + google_query
          )
          print("google search url: " + url)
          response = requests.get(url)
          response_json = json.loads(response.text)
          print(f"***** google search {int((time.time()-start_wall_time)*10)/10} sec")
      except:
          traceback.print_exc()
          return

      if "items" not in response_json.keys():
          print("no return from google ...", response, response_json.keys(), response_json)
          return

      offset += len(response_json["items"])

      for i in range(len(response_json["items"])):
          yield response_json["items"][i]["link"].lstrip().rstrip()

      retries += 1

  def search(self, query: str, limit: int):
    search_results = self.google_search(query, limit)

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
                results.append({'url':url, 'content':content})
              in_process.remove(future)

      executor.shutdown(wait=False)

      return results
