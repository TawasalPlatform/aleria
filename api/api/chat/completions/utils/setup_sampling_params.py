from vllm.sampling_params import SamplingParams


def setup_sampling_params(request) -> SamplingParams:
    # name, value = "presence_penalty", 0.2
    # if not getattr(request, name, None):
    #     setattr(request, name, value)
    #     logger.info(f"set {name} to {str(value)}")
    # else:
    #     logger.info(f"{name} is set to {str(getattr(request, name, None))}")

    # name, value = "frequency_penalty", 0.3
    # if not getattr(request, name, None):
    #     setattr(request, name, value)
    #     logger.info(f"set {name} to {str(value)}")
    # else:
    #     logger.info(f"{name} is set to {str(getattr(request, name, None))}")

    return SamplingParams(
        n=request.n,
        presence_penalty=request.presence_penalty,
        frequency_penalty=request.frequency_penalty,
        repetition_penalty=request.repetition_penalty,
        temperature=request.temperature,
        top_p=request.top_p,
        min_p=request.min_p,
        stop=request.stop,
        stop_token_ids=request.stop_token_ids,
        max_tokens=request.max_tokens,
        best_of=request.best_of,
        top_k=request.top_k,
        ignore_eos=request.ignore_eos,
        use_beam_search=request.use_beam_search,
        skip_special_tokens=request.skip_special_tokens,
        spaces_between_special_tokens=request.spaces_between_special_tokens,
    )
