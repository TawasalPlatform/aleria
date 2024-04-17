import json
import logging
from datetime import datetime, timezone
from pydantic.json import pydantic_encoder


from fastapi import Depends

from api.database.client import Log, get_db
from sqlalchemy.orm import Session


logging.getLogger("httpx").setLevel(logging.WARNING)


class RemoteLoggingHandler(logging.Handler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.db = get_db()

    def emit(self, record: logging.LogRecord):
        try:
            log_data = Log()
            log_data.domain = record.name
            log_data.message = record.message
            log_data.extra = json.loads(json.dumps(record.extra, default=pydantic_encoder))
            log_data.timestamp = datetime.now(timezone.utc).isoformat()

            db = self.db
            db.add(log_data)
            db.commit()

        except Exception as e:
            print(f"Error logging to postgres: {e}")

    def close(self) -> None:
        self.db.close()
        return super().close()
