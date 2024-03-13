from api.logger.ContextLogger import create_logger
from vllm.sampling_params import SamplingParams
from vllm.utils import random_uuid

logger = create_logger("hermes")


async def generate_hermes(messages, engine, old_tokenizer, sampling_params):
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
        logger.info(f"FCALLS PROMPT : {prompt}")

        gens = []
        async for gen in engine.generate(
            prompt=prompt,
            sampling_params=sampling_params,
            request_id=f"cmpl-{random_uuid()}",
        ):
            gens.append(gen)
        logger.info(f"GENERATE_HERMES_ : {str(gens[-1])}")
        return gens[-1]
    except Exception as e:
        logger.info(f"GENERATE_HERMES FAIL:{e}")
        return None
