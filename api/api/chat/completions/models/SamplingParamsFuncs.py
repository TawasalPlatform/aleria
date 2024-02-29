from pydantic import BaseModel, Field


from typing import List, Optional, Union


class SamplingParamsFuncs(BaseModel):
    temperature: float = 0.1  # Adjusted to non-Optional with a default value of 1.0
    top_p: float = 1.0  # Adjusted to non-Optional with a default value of 1.0
    n: int = 1  # Already aligned
    max_tokens: int = 8000  # Changed default to 16 to match `SamplingParams`
    stop: Optional[Union[str, List[str]]] = Field(default_factory=list)  # Aligned
    stream: Optional[bool] = (
        False  # Not required by `SamplingParams`, can be omitted or handled separately
    )
    presence_penalty: float = 0.0  # Adjusted to non-Optional
    frequency_penalty: float = 0.0  # Adjusted to non-Optional
    best_of: int = 8  # Adjusted to non-Optional
    top_k: int = -1  # Already aligned
    ignore_eos: bool = False  # Adjusted to non-Optional
    use_beam_search: bool = False  # Adjusted to non-Optional
    stop_token_ids: List[int] = Field(default_factory=list)  # Aligned
    skip_special_tokens: bool = True  # Adjusted to non-Optional
    spaces_between_special_tokens: bool = True  # Adjusted to non-Optional
    add_generation_prompt: Optional[bool] = (
        True  # Not required by `SamplingParams`, can be omitted or handled separately
    )
    echo: Optional[bool] = (
        False  # Not required by `SamplingParams`, can be omitted or handled separately
    )
    repetition_penalty: float = 1.0  # Adjusted to non-Optional
    min_p: float = 0.0  # Adjusted to non-Optional

    # Adding missing parameters with their defaults to match `SamplingParams` init
    length_penalty: float = 1.0
    early_stopping: Union[bool, str] = False
