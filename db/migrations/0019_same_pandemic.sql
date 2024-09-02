UPDATE docs
SET summary = REPLACE(summary, '?max_open_connections=100', '')
WHERE summary LIKE '%?max_open_connections=100%';