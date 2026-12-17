-- What actually happened to the last few emails.
SELECT to_char(created_at, 'HH24:MI:SS') AS at,
       status,
       template,
       "to",
       coalesce(error, '') AS error
  FROM email_log
 ORDER BY created_at DESC
 LIMIT 8;
