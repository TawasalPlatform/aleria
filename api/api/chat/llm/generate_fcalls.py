from api.chat.llm.engine import Engine
from api.logger.ContextLogger import create_logger
from vllm import RequestOutput
from vllm.sampling_params import SamplingParams
from vllm.utils import random_uuid

logger = create_logger("fcall_generator")


async def generate_fcalls(messages, engine: Engine, old_tokenizer, sampling_params):
    try:
        # print(f'SAMPLING PARAMS FCALLS: {sampling_params}')
        # try:
        #     sampling_params = SamplingParams(**sampling_params)
        # except Exception as e:
        #     print(f'GENERATE HERMES EXCEPTION: {str(e)}')
        sampling_params = SamplingParams(
            max_tokens=8192, temperature=0.1, best_of=8
        )  # , temperature=0.1, best_of=8)

        prompt = ""
        for a in messages:
            prompt += (
                "<|im_start|>" + a["role"] + "\n" + a["content"] + "<|im_end|>" + "\n\n"
            )
        prompt += "<|im_start|>assistant\n"

        tokens = old_tokenizer(prompt).input_ids
        if len(tokens) > 8000:
            logger.info("CROPPING FOR FCALLS")
            tokens = tokens[8000:]
        prompt = old_tokenizer.decode(tokens)
        logger.info("fcall generation prompt", {"propmt": prompt})

        gens = []
        async for gen in engine.generate(
            prompt=prompt,
            sampling_params=sampling_params,
            request_id=f"cmpl-{random_uuid()}",
        ):
            gens.append(gen)
        logger.info("fcall generation result", {"result": cleanup_message(gens[-1])})
        return gens[-1]
    except Exception as e:
        logger.info(f"fcall generation error", {"error": e})
        return None


def cleanup_message(content):
    excluded_attrs = ["prompt_token_ids", "token_ids"]

    if content is None:
        return None

    if isinstance(content, list):
        return [cleanup_message(item) for item in content]

    if not hasattr(content, "__dict__"):
        return content

    attrs = vars(content)

    filtered = {
        key: cleanup_message(value)
        for key, value in attrs.items()
        if key not in excluded_attrs
    }

    return filtered
