from api.chat.completions.models.SamplingParamsFuncs import SamplingParamsFuncs
from pydantic import BaseModel, Field


from typing import Dict, List


class Actions(BaseModel):
    enabled: bool = False
    messages: List[Dict[str, str]] = Field(default_factory=list)
    sampling_params: SamplingParamsFuncs = Field(default_factory=SamplingParamsFuncs)
