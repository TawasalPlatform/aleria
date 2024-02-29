import requests

from datetime import datetime

SUPABASE_URL = "https://acdqyzkmxtenyoamguom.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFjZHF5emtteHRlbnlvYW1ndW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDU5MTQ2OTcsImV4cCI6MjAyMTQ5MDY5N30.i7msIsu-JGOouLWz_v9MJVLWtbfi_gXZEWWjR5xGMhc"
TABLE_NAME = "logs"


async def send_log_to_supabase(log_message):
    try:
        url = f"{SUPABASE_URL}/rest/v1/{TABLE_NAME}"
        headers = {
            "apikey": SUPABASE_KEY,
            "Authorization": f"Bearer {SUPABASE_KEY}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        }
        data = {
            "timestamp": datetime.now().isoformat(),
            "message": log_message,
        }
        response = requests.post(url, json=data, headers=headers)
        if response.status_code != 201:
            print("Error while adding log:", response.text)
    except Exception as e:
        print(f"send_log_to_supabase error: {str(e)}")
