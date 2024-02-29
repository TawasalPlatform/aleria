from partial_json_parser import loads
import re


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
                print(f"EXCEPTION AT FCALL {match}:")
                print(str(e))
        if res:
            return res
        return None
    except Exception as e:
        print("EXCEPTION AT FCALL" + str(e))
