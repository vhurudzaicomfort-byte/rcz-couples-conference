-- Removes the end-to-end test registration made while bringing the live
-- database up, and resets the reference counter so the first real couple is
-- RCI-2027-0001.
--
-- Deliberately narrow: it matches the one test address rather than emptying
-- the table, so it stays safe to run even if a real registration arrives
-- first. The counter is only rewound when nothing is left.
--
-- Run it on the server with:
--     sudo -u postgres psql -d rci -f cleanup.sql

BEGIN;

DELETE FROM registration
 WHERE lower(email) = 'livecheck.sibanda@example.com';

-- payment, attachment, credential and room_allocation cascade from the
-- delete above; audit_log keeps its rows with a null registration_id.

DO $$
BEGIN
  IF (SELECT count(1) FROM registration) = 0 THEN
    PERFORM setval('registration_ref_seq', 1, false);
    RAISE NOTICE 'Table empty, reference counter rewound to RCI-2027-0001.';
  ELSE
    RAISE NOTICE 'Real registrations present, counter left alone.';
  END IF;
END $$;

COMMIT;

SELECT count(1) AS registrations_remaining FROM registration;
