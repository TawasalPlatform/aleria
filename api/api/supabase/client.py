import supabase


def client():
    return supabase.create_client(
        "https://acdqyzkmxtenyoamguom.supabase.co",
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFjZHF5emtteHRlbnlvYW1ndW9tIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MDU5MTQ2OTcsImV4cCI6MjAyMTQ5MDY5N30.i7msIsu-JGOouLWz_v9MJVLWtbfi_gXZEWWjR5xGMhc",
    )
