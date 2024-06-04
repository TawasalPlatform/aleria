from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Awesome API"

    host: str
    port: int
    api_debug: bool = False
    api_docs_enabled: bool = False

    db_connection: str

    trust_remote_code: bool = False
    model: str = None
    tensor_parallel_size: int = None
    dtype: str = None
    worker_use_ray: str = None
    max_num_batched_tokens: int = None
    gpu_memory_utilization: float = None

    cuda_visible_devices: str = None

    maxlen_context: int = 1024

    model_config = SettingsConfigDict(env_file=".env")


@lru_cache
def get_config():
    return Settings()
