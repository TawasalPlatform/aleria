import re
import json
import inspect
from typing import get_type_hints
import xml.etree.ElementTree as ET

from vllm.sampling_params import SamplingParams
from vllm.utils import random_uuid
from typing import List
from copy import deepcopy


def get_type_name(t):
    if isinstance(t, str):
        return t
    elif hasattr(t, '__name__'):
        return t.__name__
    else:
        return str(t)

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
        "returns": get_type_name(type_hints.get('return', 'Async Generator'))    
        }
    for name, _ in signature.parameters.items():
        param_type = get_type_name(type_hints.get(name, type(None)))
        function_info["parameters"]["properties"][name] = {"type": param_type}
    return json.dumps(function_info, indent=2)
    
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

async def generate_hermes(messages, engine, funcs, old_tokenizer):
    # messages = [a for a in messages if a.get('role') == 'user']
    print(f'GENERATE HERMES messages: {str(messages)}')
    try:
        tokenizer = deepcopy(old_tokenizer)
        serialized_funcs = [serialize_function_to_json(a) for a in funcs]
        serialized_funcs = '\n'.join(serialized_funcs)
        fn = """{"name": "function_name", "arguments": {"arg_1": "value_1", "arg_2": value_2, ...}}"""
        prefix = f"""<|im_start|>system
You are function caller, you have internet access and access to user documents in company database.
Do not use functions if user says hello. Answer with [noneed] instead.
You have this functions:
{serialized_funcs}

To use them respond with:
<multiplefunctions>
    <functioncall> {fn} </functioncall>
    <functioncall> {fn} </functioncall>
    ..
</multiplefunctions>

Only answer with functioncalls or empty sequence.
Do not use functions if user says hello or just talks to you.<|im_end|>"""

        template = prefix + '''
{% for message in messages %}
{{'<|im_start|>' + message['role'] + '\n' + message['content'] + '<|im_end|>'}}
{% endfor %}
<|im_start|>assistant'''

#         template =  """{{bos_token}}"""+prefix+"""
# {% for message in messages %}
# {% if message['role'] == 'user' %}
# {{'[INST] ' + message['content'] + ' [/INST]'}}
# {% elif message['role'] == 'assistant' %}
# {{message['content']}}
# {% endif %}
# {% endfor %}"""


        tokenizer.chat_template = template
        prompt = tokenizer.apply_chat_template(messages, tokenize=False)
        # print(f'FUNCGEN PROMPT_ : {prompt}')
        
        gens = []
        async for gen in engine.generate(prompt, SamplingParams(max_tokens=256, temperature=0.1), request_id=f"cmpl-{random_uuid()}"):
            gens.append(gen)
        if not gens:
            print(f'GENERATE_HERMES NO GEN')
            return None
        print(f'GENERATE_HERMES_: {str(gens[-1])}')
        return gens[-1]
    except Exception as e:
        print(f'GENERATE_HERMES FAIL:{e}')
        return None
    