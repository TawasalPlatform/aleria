from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "Tools API"

    host: str
    port: int

    #db_connection: str

    cors_enabled: bool = False

    auth_token: str
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


@lru_cache
def get_config():
    return Settings()
