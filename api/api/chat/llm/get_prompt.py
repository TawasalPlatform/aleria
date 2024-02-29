def get_prompt(fcalls, results, messages):
    # fcall_report = "No functions called.\n"
    # if fcalls:
    #     fcall_report = str([a.get("name") for a in fcalls])
    #     fcall_report = f"You called functions: {fcall_report}\n"

    completion_results = ""
    if results:
        completion_results = (
            f"You called functions as asked. Result of completion: {str(results)}\n"
        )

    # last_user_msg = [a for a in messages if a['role'] == 'user'][-1]

    for i, msg in enumerate(messages):
        if msg["role"] == "user":
            last_user_msg_index = i

    if last_user_msg_index is not None:
        last_user_msg = messages.pop(last_user_msg_index)
    else:
        last_user_msg = None

    message_history = []
    for msg in messages:
        s = (
            "<|im_start|>"
            + msg["role"].strip()
            + "\n"
            + msg["content"].strip()
            + "<|im_end|>"
            + "\n\n"
        )
        message_history.append(s)

    prompt = "".join(message_history)
    # prompt += f'<|im_start|>system\n{fcall_report}\n{completion_results}\n<|im_end|>'
    if completion_results:
        prompt += f"<|im_start|>system\n{completion_results}\nUse this info to help user, if information is irrelevant summarize it and tell user. Use markdown as your primary formatter."  # to render images and
    prompt += (
        "<|im_start|>"
        + last_user_msg["role"].strip()
        + "\n"
        + last_user_msg["content"].strip()
        + "<|im_end|>"
        + "\n\n"
    )
    prompt += "<|im_start|>assistant\n"
    return prompt
