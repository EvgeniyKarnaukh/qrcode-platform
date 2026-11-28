# Migrations

One migration per change, named `YYYYMMDDHHMMSS_<module>_<what>.sql`. A module changes only its own tables.
Applied to staging first; production only after review. The schema itself starts in phase 1 (see docs/adr).
