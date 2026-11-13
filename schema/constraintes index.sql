BEGIN;

-- 1) COMPANIES: avoid unnamed companies and malformed contact emails.
ALTER TABLE companies
    ADD CONSTRAINT ck_companies_name_nonblank
        CHECK (length(btrim(name)) > 0),
    ADD CONSTRAINT ck_companies_contact_email
        CHECK (contact_email IS NULL OR
               contact_email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$');

-- 2) SERVICE AREAS: a name and stored geographic boundary must be provided.
ALTER TABLE service_areas
    ADD CONSTRAINT ck_service_areas_name_nonblank
        CHECK (length(btrim(name)) > 0),
    ADD CONSTRAINT ck_service_areas_boundary_nonblank
        CHECK (length(btrim(boundary_geo)) > 0);

-- 3) SERVICE POLICIES: reasonable age range for configurable eligibility.
ALTER TABLE service_policies
    ADD CONSTRAINT ck_service_policies_min_age_max
        CHECK (min_age <= 120);

-- 4) USERS: valid-looking email, name, and dates.
-- Existing 01 script already ensures email UNIQUE and role rider/admin/company.
ALTER TABLE users
    ADD CONSTRAINT ck_users_full_name_nonblank
        CHECK (length(btrim(full_name)) > 0),
    ADD CONSTRAINT ck_users_email_format
        CHECK (email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'),
    ADD CONSTRAINT ck_users_birth_before_registration
        CHECK (date_of_birth IS NULL OR date_of_birth <= created_at::date);

-- 5) STATIONS: a station's name cannot be blank.
-- Coordinates and nonnegative capacity are already checked by 01.
ALTER TABLE stations
    ADD CONSTRAINT ck_stations_name_nonblank
        CHECK (length(btrim(name)) > 0),
    ADD CONSTRAINT ck_stations_status_nonblank
        CHECK (length(btrim(status)) > 0);

-- 6) PARKING ZONES: named zones with boundary data and an optional valid station.
ALTER TABLE parking_zones
    ADD CONSTRAINT ck_parking_zones_name_nonblank
        CHECK (length(btrim(name)) > 0),
    ADD CONSTRAINT ck_parking_zones_boundary_nonblank
        CHECK (length(btrim(boundary_geo)) > 0);

-- 7) BIKES: nonempty identifiers and statuses.
-- Battery 0..100 and nonnegative maintenance km are already checked by 01.
ALTER TABLE bikes
    ADD CONSTRAINT ck_bikes_plate_nonblank
        CHECK (length(btrim(plate_id)) > 0),
    ADD CONSTRAINT ck_bikes_status_nonblank
        CHECK (length(btrim(status)) > 0);

-- 8) PAYMENT METHODS: secure token must be present.
-- Existing script validates exactly four numeric card_last4 characters.
ALTER TABLE payment_methods
    ADD CONSTRAINT ck_payment_methods_token_nonblank
        CHECK (length(btrim(provider_token)) > 0);

-- 9) RENTALS: statuses cannot be empty; closing a rental requires an end time.
-- If your team records an end_time before obtaining a successful lock confirmation,
-- this still allows locked_at_end = FALSE with a non-NULL end_time.
ALTER TABLE rentals
    ADD CONSTRAINT ck_rentals_status_nonblank
        CHECK (length(btrim(status)) > 0),
    ADD CONSTRAINT ck_rentals_locked_requires_end
        CHECK (NOT locked_at_end OR end_time IS NOT NULL);

-- 10) SAFETY ACKNOWLEDGEMENTS: one acknowledgement per policy version per rider.
ALTER TABLE safety_acks
    ADD CONSTRAINT ck_safety_acks_version_nonblank
        CHECK (length(btrim(guideline_version)) > 0),
    ADD CONSTRAINT uq_safety_acks_user_version
        UNIQUE (user_id, guideline_version);

-- 11) NOTIFICATIONS: no blank messages/channels.
ALTER TABLE notifications
    ADD CONSTRAINT ck_notifications_type_nonblank
        CHECK (length(btrim(type)) > 0),
    ADD CONSTRAINT ck_notifications_channel_nonblank
        CHECK (length(btrim(channel)) > 0),
    ADD CONSTRAINT ck_notifications_message_nonblank
        CHECK (length(btrim(message)) > 0);

-- 12) MAINTENANCE: timestamps are already validated in 01.
ALTER TABLE maintenance_tasks
    ADD CONSTRAINT ck_maintenance_trigger_nonblank
        CHECK (length(btrim(trigger_type)) > 0),
    ADD CONSTRAINT ck_maintenance_status_nonblank
        CHECK (length(btrim(status)) > 0);

-- 13) BIKE ACCESS ATTEMPTS: allowed actions are already lock/unlock in 01.
ALTER TABLE bike_access_attempts
    ADD CONSTRAINT ck_access_attempt_status_nonblank
        CHECK (length(btrim(status)) > 0);

-- 14) ROUTES: destination must be meaningful.
ALTER TABLE routes
    ADD CONSTRAINT ck_routes_destination_nonblank
        CHECK (length(btrim(destination)) > 0);

-- 15) PAYMENTS: prevent blank statuses, and duplicate non-null provider references.
ALTER TABLE payments
    ADD CONSTRAINT ck_payments_status_nonblank
        CHECK (length(btrim(status)) > 0);
CREATE UNIQUE INDEX uq_payments_provider_ref_present
    ON payments (provider_ref) WHERE provider_ref IS NOT NULL;

-- 16) PENALTIES: reason is required and nonblank.
ALTER TABLE penalties
    ADD CONSTRAINT ck_penalties_reason_nonblank
        CHECK (length(btrim(reason)) > 0);

-- 17) SUPPORT REQUESTS: require meaningful category, message, status.
ALTER TABLE support_requests
    ADD CONSTRAINT ck_support_category_nonblank
        CHECK (length(btrim(category)) > 0),
    ADD CONSTRAINT ck_support_message_nonblank
        CHECK (length(btrim(message)) > 0),
    ADD CONSTRAINT ck_support_status_nonblank
        CHECK (length(btrim(status)) > 0);

-- 18) DAMAGE REPORTS: require an identifiable report with a description.
ALTER TABLE damage_reports
    ADD CONSTRAINT ck_damage_reference_nonblank
        CHECK (length(btrim(reference_no)) > 0),
    ADD CONSTRAINT ck_damage_description_nonblank
        CHECK (length(btrim(description)) > 0);

-- 19) KPI REPORTS: ensure the quarter is explicitly formatted as YYYY-Q1..YYYY-Q4.
ALTER TABLE kpi_reports
    ADD CONSTRAINT ck_kpi_quarter_format
        CHECK (quarter ~ '^[0-9]{4}-Q[1-4]$'),
    ADD CONSTRAINT ck_kpi_data_nonblank
        CHECK (length(btrim(kpi_data)) > 0),
    ADD CONSTRAINT uq_kpi_company_quarter
        UNIQUE (company_id, quarter);

-- 20) DISPUTES: the 01 script already requires at least one associated
-- penalty/payment/support request. Here we only prevent blank statuses.
ALTER TABLE disputes
    ADD CONSTRAINT ck_disputes_status_nonblank
        CHECK (length(btrim(status)) > 0);

-- Indexes accelerate common foreign-key joins. PostgreSQL does not
-- automatically index the referencing columns of every foreign key.
-- CREATE INDEX IF NOT EXISTS allows index reruns, but ALTER TABLE above
-- still makes this script a one-time migration.
CREATE INDEX IF NOT EXISTS ix_users_company_id ON users(company_id);
CREATE INDEX IF NOT EXISTS ix_stations_area_id ON stations(area_id);
CREATE INDEX IF NOT EXISTS ix_parking_zones_area_id ON parking_zones(area_id);
CREATE INDEX IF NOT EXISTS ix_parking_zones_station_id ON parking_zones(station_id);
CREATE INDEX IF NOT EXISTS ix_bikes_company_id ON bikes(company_id);
CREATE INDEX IF NOT EXISTS ix_bikes_station_id ON bikes(station_id);
CREATE INDEX IF NOT EXISTS ix_pricing_rules_admin_id ON pricing_rules(admin_id);
CREATE INDEX IF NOT EXISTS ix_payment_methods_user_id ON payment_methods(user_id);
CREATE INDEX IF NOT EXISTS ix_rentals_user_id ON rentals(user_id);
CREATE INDEX IF NOT EXISTS ix_rentals_bike_id ON rentals(bike_id);
CREATE INDEX IF NOT EXISTS ix_rentals_rule_id ON rentals(rule_id);
CREATE INDEX IF NOT EXISTS ix_rentals_start_station_id ON rentals(start_station_id);
CREATE INDEX IF NOT EXISTS ix_rentals_end_station_id ON rentals(end_station_id);
CREATE INDEX IF NOT EXISTS ix_safety_acks_user_id ON safety_acks(user_id);
CREATE INDEX IF NOT EXISTS ix_notifications_user_id ON notifications(user_id);
CREATE INDEX IF NOT EXISTS ix_maintenance_tasks_bike_id ON maintenance_tasks(bike_id);
CREATE INDEX IF NOT EXISTS ix_maintenance_tasks_assigned_to ON maintenance_tasks(assigned_to);
CREATE INDEX IF NOT EXISTS ix_access_attempts_bike_id ON bike_access_attempts(bike_id);
CREATE INDEX IF NOT EXISTS ix_access_attempts_user_id ON bike_access_attempts(user_id);
CREATE INDEX IF NOT EXISTS ix_access_attempts_rental_id ON bike_access_attempts(rental_id);
CREATE INDEX IF NOT EXISTS ix_routes_rental_id ON routes(rental_id);
CREATE INDEX IF NOT EXISTS ix_payments_rental_id ON payments(rental_id);
CREATE INDEX IF NOT EXISTS ix_payments_method_id ON payments(method_id);
CREATE INDEX IF NOT EXISTS ix_penalties_rental_id ON penalties(rental_id);
CREATE INDEX IF NOT EXISTS ix_support_requests_user_id ON support_requests(user_id);
CREATE INDEX IF NOT EXISTS ix_support_requests_rental_id ON support_requests(rental_id);
CREATE INDEX IF NOT EXISTS ix_support_requests_resolved_by ON support_requests(resolved_by);
CREATE INDEX IF NOT EXISTS ix_damage_reports_user_id ON damage_reports(user_id);
CREATE INDEX IF NOT EXISTS ix_damage_reports_bike_id ON damage_reports(bike_id);
CREATE INDEX IF NOT EXISTS ix_feedback_user_id ON feedback(user_id);
CREATE INDEX IF NOT EXISTS ix_disputes_user_id ON disputes(user_id);
CREATE INDEX IF NOT EXISTS ix_disputes_penalty_id ON disputes(penalty_id);
CREATE INDEX IF NOT EXISTS ix_disputes_payment_id ON disputes(payment_id);
CREATE INDEX IF NOT EXISTS ix_disputes_support_id ON disputes(support_id);

COMMIT;

-- Quick inspection: show constraints added and those created by 01.
SELECT conrelid::regclass AS table_name,
       conname AS constraint_name,
       contype AS constraint_type
FROM pg_constraint
WHERE connamespace = 'public'::regnamespace
ORDER BY table_name, constraint_name;
