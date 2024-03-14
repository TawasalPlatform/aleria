

import logging
from datetime import datetime, timezone

from api.supabase.client import client

logging.getLogger("httpx").setLevel(logging.WARNING)


class SupabaseLoggingHandler(logging.Handler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.client = client()

    def emit(self, record: logging.LogRecord):
        log_data = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "message": record.message,
            "domain": record.name,
            "extra": record.extra,
        }
        try:
            self.client.table("logs").insert(log_data).execute()
        except Exception as e:
            print(f"Error logging to Supabase: {e}")
