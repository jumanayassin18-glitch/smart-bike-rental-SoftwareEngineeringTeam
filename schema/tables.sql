-- 1. Independent / parent entities
CREATE TABLE companies (
    company_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    contract_ref VARCHAR(50),
    contact_email VARCHAR(255)
);

CREATE TABLE service_areas (
    area_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    boundary_geo TEXT NOT NULL
);

CREATE TABLE service_policies (
    policy_id SERIAL PRIMARY KEY,
    min_age INT NOT NULL CHECK (min_age >= 0),
    eligibility_notes TEXT,
    effective_from TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

-- Users may be independent riders/admins or affiliated with a company.
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    company_id INT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(10) NOT NULL,
    contact_verified BOOLEAN NOT NULL DEFAULT FALSE,
    date_of_birth DATE,
    eligible BOOLEAN NOT NULL DEFAULT FALSE,
    unpaid_balance NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (unpaid_balance >= 0),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_users_company FOREIGN KEY (company_id)
        REFERENCES companies(company_id) ON DELETE SET NULL,
    CONSTRAINT ck_users_role CHECK (role IN ('rider', 'admin', 'company'))
);

CREATE TABLE stations (
    station_id SERIAL PRIMARY KEY,
    area_id INT NOT NULL,
    name VARCHAR(100) NOT NULL UNIQUE,
    latitude NUMERIC(9,6) NOT NULL CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(9,6) NOT NULL CHECK (longitude BETWEEN -180 AND 180),
    capacity INT NOT NULL CHECK (capacity >= 0),
    status VARCHAR(20) NOT NULL,
    CONSTRAINT fk_stations_area FOREIGN KEY (area_id)
        REFERENCES service_areas(area_id) ON DELETE RESTRICT
);

CREATE TABLE parking_zones (
    zone_id SERIAL PRIMARY KEY,
    area_id INT NOT NULL,
    station_id INT,
    name VARCHAR(100) NOT NULL,
    boundary_geo TEXT NOT NULL,
    parking_allowed BOOLEAN NOT NULL,
    rule_note TEXT,
    CONSTRAINT fk_parking_zones_area FOREIGN KEY (area_id)
        REFERENCES service_areas(area_id) ON DELETE RESTRICT,
    CONSTRAINT fk_parking_zones_station FOREIGN KEY (station_id)
        REFERENCES stations(station_id) ON DELETE SET NULL
);

CREATE TABLE bikes (
    bike_id SERIAL PRIMARY KEY,
    company_id INT NOT NULL,
    station_id INT,
    plate_id VARCHAR(50) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL,
    battery_level INT NOT NULL CHECK (battery_level BETWEEN 0 AND 100),
    km_since_maintenance NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (km_since_maintenance >= 0),
    last_maintenance_date DATE,
    is_locked BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_bikes_company FOREIGN KEY (company_id)
        REFERENCES companies(company_id) ON DELETE RESTRICT,
    CONSTRAINT fk_bikes_station FOREIGN KEY (station_id)
        REFERENCES stations(station_id) ON DELETE SET NULL
);

CREATE TABLE pricing_rules (
    rule_id SERIAL PRIMARY KEY,
    admin_id INT NOT NULL,
    unlock_fee NUMERIC(6,2) NOT NULL CHECK (unlock_fee >= 0),
    per_minute_rate NUMERIC(6,2) NOT NULL CHECK (per_minute_rate >= 0),
    other_charges NUMERIC(6,2) NOT NULL DEFAULT 0 CHECK (other_charges >= 0),
    effective_from TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_pricing_rules_admin FOREIGN KEY (admin_id)
        REFERENCES users(user_id) ON DELETE RESTRICT
);

CREATE TABLE payment_methods (
    method_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    provider_token VARCHAR(255) NOT NULL,
    card_last4 CHAR(4) NOT NULL,
    expiry DATE NOT NULL,
    is_valid BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_payment_methods_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT,
    CONSTRAINT ck_card_last4 CHECK (card_last4 ~ '^[0-9]{4}$')
);

-- 2. Main transactional entity
CREATE TABLE rentals (
    rental_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    bike_id INT NOT NULL,
    rule_id INT NOT NULL,
    start_station_id INT NOT NULL,
    end_station_id INT,
    start_time TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    end_time TIMESTAMP,
    distance_km NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (distance_km >= 0),
    total_cost NUMERIC(8,2) NOT NULL DEFAULT 0 CHECK (total_cost >= 0),
    status VARCHAR(20) NOT NULL,
    locked_at_end BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_rentals_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT,
    CONSTRAINT fk_rentals_bike FOREIGN KEY (bike_id)
        REFERENCES bikes(bike_id) ON DELETE RESTRICT,
    CONSTRAINT fk_rentals_rule FOREIGN KEY (rule_id)
        REFERENCES pricing_rules(rule_id) ON DELETE RESTRICT,
    CONSTRAINT fk_rentals_start_station FOREIGN KEY (start_station_id)
        REFERENCES stations(station_id) ON DELETE RESTRICT,
    CONSTRAINT fk_rentals_end_station FOREIGN KEY (end_station_id)
        REFERENCES stations(station_id) ON DELETE SET NULL,
    CONSTRAINT ck_rentals_time CHECK (end_time IS NULL OR end_time >= start_time)
);

-- 3. Tables referring to users, bikes, rentals, or payment methods
CREATE TABLE safety_acks (
    ack_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    acknowledged_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    guideline_version VARCHAR(20) NOT NULL,
    CONSTRAINT fk_safety_acks_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT
);

CREATE TABLE notifications (
    notification_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    type VARCHAR(20) NOT NULL,
    channel VARCHAR(10) NOT NULL,
    message TEXT NOT NULL,
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT
);

CREATE TABLE maintenance_tasks (
    task_id SERIAL PRIMARY KEY,
    bike_id INT NOT NULL,
    assigned_to INT,
    trigger_type VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    CONSTRAINT fk_maintenance_tasks_bike FOREIGN KEY (bike_id)
        REFERENCES bikes(bike_id) ON DELETE RESTRICT,
    CONSTRAINT fk_maintenance_tasks_assignee FOREIGN KEY (assigned_to)
        REFERENCES users(user_id) ON DELETE SET NULL,
    CONSTRAINT ck_maintenance_completion CHECK (completed_at IS NULL OR completed_at >= created_at)
);

CREATE TABLE bike_access_attempts (
    attempt_id SERIAL PRIMARY KEY,
    bike_id INT NOT NULL,
    user_id INT NOT NULL,
    rental_id INT,
    attempt_type VARCHAR(10) NOT NULL,
    status VARCHAR(20) NOT NULL,
    failure_reason TEXT,
    attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_access_attempts_bike FOREIGN KEY (bike_id)
        REFERENCES bikes(bike_id) ON DELETE RESTRICT,
    CONSTRAINT fk_access_attempts_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT,
    CONSTRAINT fk_access_attempts_rental FOREIGN KEY (rental_id)
        REFERENCES rentals(rental_id) ON DELETE SET NULL,
    CONSTRAINT ck_access_attempt_type CHECK (attempt_type IN ('lock', 'unlock'))
);

CREATE TABLE routes (
    route_id SERIAL PRIMARY KEY,
    rental_id INT NOT NULL,
    destination VARCHAR(255) NOT NULL,
    path_geo TEXT,
    est_minutes INT CHECK (est_minutes >= 0),
    battery_sufficient BOOLEAN,
    CONSTRAINT fk_routes_rental FOREIGN KEY (rental_id)
        REFERENCES rentals(rental_id) ON DELETE RESTRICT
);

CREATE TABLE payments (
    payment_id SERIAL PRIMARY KEY,
    rental_id INT NOT NULL,
    method_id INT NOT NULL,
    amount NUMERIC(8,2) NOT NULL CHECK (amount >= 0),
    status VARCHAR(20) NOT NULL,
    provider_ref VARCHAR(50),
    auth_status VARCHAR(20),
    attempted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_rental FOREIGN KEY (rental_id)
        REFERENCES rentals(rental_id) ON DELETE RESTRICT,
    CONSTRAINT fk_payments_method FOREIGN KEY (method_id)
        REFERENCES payment_methods(method_id) ON DELETE RESTRICT
);

CREATE TABLE penalties (
    penalty_id SERIAL PRIMARY KEY,
    rental_id INT NOT NULL,
    reason VARCHAR(255) NOT NULL,
    amount NUMERIC(8,2) NOT NULL CHECK (amount >= 0),
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_penalties_rental FOREIGN KEY (rental_id)
        REFERENCES rentals(rental_id) ON DELETE RESTRICT
);

CREATE TABLE support_requests (
    support_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    rental_id INT,
    resolved_by INT,
    category VARCHAR(20) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_support_requests_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT,
    CONSTRAINT fk_support_requests_rental FOREIGN KEY (rental_id)
        REFERENCES rentals(rental_id) ON DELETE SET NULL,
    CONSTRAINT fk_support_requests_resolver FOREIGN KEY (resolved_by)
        REFERENCES users(user_id) ON DELETE SET NULL
);

CREATE TABLE damage_reports (
    report_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    bike_id INT NOT NULL,
    reference_no VARCHAR(20) NOT NULL UNIQUE,
    description TEXT NOT NULL,
    latitude NUMERIC(9,6) CHECK (latitude BETWEEN -90 AND 90),
    longitude NUMERIC(9,6) CHECK (longitude BETWEEN -180 AND 180),
    reported_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_damage_reports_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT,
    CONSTRAINT fk_damage_reports_bike FOREIGN KEY (bike_id)
        REFERENCES bikes(bike_id) ON DELETE RESTRICT
);

CREATE TABLE feedback (
    feedback_id SERIAL PRIMARY KEY,
    rental_id INT NOT NULL UNIQUE,
    user_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    CONSTRAINT fk_feedback_rental FOREIGN KEY (rental_id)
        REFERENCES rentals(rental_id) ON DELETE RESTRICT,
    CONSTRAINT fk_feedback_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT
);

CREATE TABLE kpi_reports (
    report_id SERIAL PRIMARY KEY,
    company_id INT NOT NULL,
    quarter VARCHAR(7) NOT NULL,
    kpi_data TEXT NOT NULL,
    generated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_kpi_reports_company FOREIGN KEY (company_id)
        REFERENCES companies(company_id) ON DELETE RESTRICT
);

-- A dispute may concern a penalty, payment, or support request.
CREATE TABLE disputes (
    dispute_id SERIAL PRIMARY KEY,
    user_id INT NOT NULL,
    penalty_id INT,
    payment_id INT,
    support_id INT,
    evidence TEXT,
    status VARCHAR(20) NOT NULL,
    decision TEXT,
    CONSTRAINT fk_disputes_user FOREIGN KEY (user_id)
        REFERENCES users(user_id) ON DELETE RESTRICT,
    CONSTRAINT fk_disputes_penalty FOREIGN KEY (penalty_id)
        REFERENCES penalties(penalty_id) ON DELETE SET NULL,
    CONSTRAINT fk_disputes_payment FOREIGN KEY (payment_id)
        REFERENCES payments(payment_id) ON DELETE SET NULL,
    CONSTRAINT fk_disputes_support FOREIGN KEY (support_id)
        REFERENCES support_requests(support_id) ON DELETE SET NULL,
    CONSTRAINT ck_disputes_subject CHECK (
        penalty_id IS NOT NULL OR payment_id IS NOT NULL OR support_id IS NOT NULL
    )
);

COMMIT;

-- Verify the tables were created in the public schema:
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;
