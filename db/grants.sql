-- Grants for the application role.
--
-- The schema is applied as the postgres superuser, so anything created
-- after the initial setup is owned by postgres and the app role has no
-- rights on it. That is how the enquiry tables went live unusable:
-- "permission denied for sequence enquiry_ref_seq".
--
-- This grants the current objects and, with ALTER DEFAULT PRIVILEGES, every
-- object postgres creates in this schema from here on — so the next
-- migration does not repeat the same failure.

GRANT USAGE ON SCHEMA public TO rci_app;

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO rci_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO rci_app;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO rci_app;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO rci_app;

-- Show what the app role can now reach, as a check rather than a hope.
SELECT tablename FROM pg_tables
 WHERE schemaname = 'public'
   AND has_table_privilege('rci_app', schemaname || '.' || tablename, 'INSERT')
 ORDER BY tablename;
