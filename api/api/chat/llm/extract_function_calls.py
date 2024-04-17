import logging
from api.logger.ContextLogger import create_logger
from partial_json_parser import loads
import re


logger = create_logger("app")


def extract_function_calls(completion):
    try:
        completion = completion.strip()
        pattern = r"<functioncall>(.*?)</functioncall>"
        matches = re.findall(pattern, completion, re.DOTALL)
        if not matches:
            return None
        res = []
        for match in matches:
            try:
                fn_call = loads(match)
                res.append(fn_call)
            except Exception as e:
                logger.info(f"fcall extraction error", {"match": match, "error": e})
        if res:
            return res
        return None
    except Exception as e:
        logger.info(f"fcall extraction error", {"error": e})
