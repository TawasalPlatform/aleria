import re
import json
import inspect
from typing import get_type_hints
import xml.etree.ElementTree as ET

from vllm.sampling_params import SamplingParams
from vllm.utils import random_uuid
from typing import List

def extract_function_calls(completion):
    completion = completion.strip()
    pattern = r"(<multiplefunctions>(.*?)</multiplefunctions>)"
    match = re.search(pattern, completion, re.DOTALL)
    if not match:
        return None
    multiplefn = match.group(1)
    root = ET.fromstring(multiplefn)
    functions = root.findall("functioncall")
    return [json.loads(fn.text) for fn in functions]

async def generate_hermes(input_seq, engine, funcs:List):
    print('enter generate hermes')
    try:
        serialized_funcs = [serialize_function_to_json(a) for a in funcs]
        serialized_funcs = '\n'.join(serialized_funcs)
    except Exception as e:
        print('BAD SERIALIZED FUNCTIONS')
        print(e)
    print(f'serialized_funcs:{serialized_funcs}')
    fn = """{"name": "function_name", "arguments": {"arg_1": "value_1", "arg_2": value_2, ...}}"""
    prompt = f"""<|im_start|>system
You are AI helper, you have access to this function:
{serialized_funcs}
To use them respond with:
<multiplefunctions>
    <functioncall> {fn} </functioncall>
    <functioncall> {fn} </functioncall>
    ..
</multiplefunctions>
Do not search_online if you can answer by yourself. Say [NONEED] instead.
If you can answer yourself, say [NONEED].
Answer with either function calls or [NONEED].
Focus on last user message, use previous one only if last is unclear.<|im_end|>

USER MESSAGES:
{input_seq}
<|im_start|>assistant\n"""
    print(f"fcalls_prompt: {prompt}")
    gens = []
    async for gen in engine.generate(prompt, SamplingParams(max_tokens=256, temperature=0.1), request_id=f"cmpl-{random_uuid()}"):
        gens.append(gen)
    print(gens[-1])
    if not gens:
        print('LIST OF GENERATIONS FOR FUNCTION CALLS EMPTY')
    return gens[-1]

def get_type_name(t):
    name = str(t)
    if "list" in name or "dict" in name:
        return name
    else:
        return t.__name__

def serialize_function_to_json(func):
    signature = inspect.signature(func)
    type_hints = get_type_hints(func)
    function_info = {
        "name": func.__name__,
        "description": func.__doc__,
        "parameters": {
            "type": "object",
            "properties": {}
        },
        "returns": type_hints.get('return', 'void').__name__
    }
    for name, _ in signature.parameters.items():
        param_type = get_type_name(type_hints.get(name, type(None)))
        function_info["parameters"]["properties"][name] = {"type": param_type}
    return json.dumps(function_info, indent=2)

async def auto_function(input_seq:str, engine, funcs):
    prompt = f"""<|im_start|>system
You can only answer with python code. You are smartest code AI. 
Try to help user by writing python code, which will be executed via exec().
Provide only code, without anything else. If there is no code needed to solve this problem print something funny.
The code you write will be executed and results will be given to the user.
You have access to this functions:
{' '.join([serialize_function_to_json(a) for a in funcs])}
You can call them directly.
<|im_start|>user
{input_seq}
Please answer with python code only.<|im_end|>
<|im_start|>assistant\n"""
    gens = []
    async for gen in engine.generate(prompt, SamplingParams(max_tokens=2048, temperature=0.1), request_id=f"cmpl-{random_uuid()}"):
        gens.append(gen)
    out = gens[-1].outputs[0].text
    print(out)
    
    prompt = f"""<|im_start|>system
You can only answer with 0 or 1. 1 means script is safe to execute, 0 means it can potentially harm files or something.
Code will be executed directly, so consider any file operations, installations, deletions, harmful.
<|im_start|>user
is this code safe to execute via eval? answer with 0 or 1, where 1 is safe, 0 is harmful.
{out}<|im_end|>
<|im_start|>assistant\n""" 
    gens = []
    async for gen in engine.generate(prompt, SamplingParams(max_tokens=8, temperature=0.1), request_id=f"cmpl-{random_uuid()}"):
        gens.append(gen)
    out2 = gens[-1].outputs[0].text
    print(out2)
    
    try:
        if int(str(out2).split()[0]):
            return({'is_safe_to_run':True, 'code':out})
        else:
            return({'is_safe_to_run':False, 'code':out})
    except Exception as e:
        print(e)
        return(f'FAIL: {e}')
    
    