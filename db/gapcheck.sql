-- Did any real couple register while email was still unconfigured?
SELECT ref,
       email,
       to_char(created_at, 'DD Mon HH24:MI') AS registered
  FROM registration
 ORDER BY created_at;

-- Any skipped mail to an address that is not a test one?
SELECT to_char(created_at, 'DD Mon HH24:MI') AS at,
       template,
       "to"
  FROM email_log
 WHERE status = 'SKIPPED'
   AND "to" NOT LIKE '%example.com'
 ORDER BY created_at;
