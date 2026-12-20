# Database Schema (`schema/`)

PostgreSQL scripts for the **Smart Bike Rental App** (`smart_bike_rental` database).

## Execution Order (pgAdmin 4 Query Tool)

Create an empty database named `smart_bike_rental`, then execute the scripts in the following order:

1. `tables.sql` — Creates all core tables and primary keys.
2. `constraintes index.sql` — Adds foreign keys, `CHECK` constraints, `UNIQUE` constraints, and indexes.
3. `04_create_qr_codes.sql` — Creates the `qr_codes` table linked to `bikes`.
4. `seed data.sql` — Inserts sample test data for development and Postman verification.
