/*
# Restrict set_updated_at trigger function execution

1. Security Changes
- Revoke EXECUTE on set_updated_at() from PUBLIC, anon, and authenticated.
- This function is a trigger helper and should never be called via the REST API.
- The trigger still works because triggers execute with owner privileges.
*/

REVOKE EXECUTE ON FUNCTION set_updated_at() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION set_updated_at() FROM anon;
REVOKE EXECUTE ON FUNCTION set_updated_at() FROM authenticated;
