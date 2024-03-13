import supabase


import logging
from datetime import datetime, timezone

logging.getLogger("httpx").setLevel(logging.WARNING)


class SupabaseLoggingHandler(logging.Handler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.client = supabase.create_client(
            "https://acdqyzkmxtenyoamguom.supabase.co",
            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFjZHF5emtteHRlbnlvYW1ndW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDU5MTQ2OTcsImV4cCI6MjAyMTQ5MDY5N30.i7msIsu-JGOouLWz_v9MJVLWtbfi_gXZEWWjR5xGMhc",
        )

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
