response_role = None


def get_role(request) -> str:
    if request.add_generation_prompt:
        return response_role
    else:
        return request.messages[-1]["role"]
