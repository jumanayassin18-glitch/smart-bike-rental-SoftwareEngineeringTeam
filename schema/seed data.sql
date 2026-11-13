BEGIN;

-- 1. Parent tables
INSERT INTO companies (company_id, name, contract_ref, contact_email) VALUES
(1, 'Cairo Mobility Co.', 'CMC-2026', 'contact@cairo-mobility.example'),
(2, 'Green Wheels Ltd.', 'GWL-2026', 'team@green-wheels.example'),
(3, 'CityCycle Partners', 'CCP-2026', 'hello@citycycle.example');

INSERT INTO service_areas (area_id, name, boundary_geo) VALUES
(1, 'New Cairo', 'DEMO_GEO_BOUNDARY_NEW_CAIRO'),
(2, 'New Administrative Capital', 'DEMO_GEO_BOUNDARY_NAC'),
(3, 'Heliopolis', 'DEMO_GEO_BOUNDARY_HELIOPOLIS');

INSERT INTO service_policies
(policy_id, min_age, eligibility_notes, effective_from, active) VALUES
(1, 15, 'Minimum age of 15; verify eligibility before first ride.', '2026-01-01 00:00:00', TRUE),
(2, 16, 'Historical trial policy (inactive).', '2025-01-01 00:00:00', FALSE),
(3, 15, 'Draft policy pending team review (inactive).', '2026-11-01 00:00:00', FALSE);

INSERT INTO users
(user_id, company_id, full_name, email, phone, password_hash, role,
 contact_verified, date_of_birth, eligible, unpaid_balance, created_at) VALUES
(1, NULL, 'Mariam Adel', 'mariam.adel@example.com', '+201000000001',
 'DEMO_HASH_NOT_FOR_AUTHENTICATION', 'rider', TRUE, '2002-05-12', TRUE, 0.00, '2026-11-01 09:00:00'),
(2, NULL, 'Omar Hassan', 'omar.hassan@example.com', '+201000000002',
 'DEMO_HASH_NOT_FOR_AUTHENTICATION', 'rider', TRUE, '2003-08-21', TRUE, 30.00, '2026-11-02 10:00:00'),
(3, 1, 'Nour Ibrahim', 'nour.admin@example.com', '+201000000003',
 'DEMO_HASH_NOT_FOR_AUTHENTICATION', 'admin', TRUE, '1995-03-11', TRUE, 0.00, '2026-11-01 08:00:00'),
(4, 2, 'Ahmed Farid', 'ahmed.partner@example.com', '+201000000004',
 'DEMO_HASH_NOT_FOR_AUTHENTICATION', 'company', TRUE, '1993-07-05', TRUE, 0.00, '2026-11-02 08:30:00');

INSERT INTO stations
(station_id, area_id, name, latitude, longitude, capacity, status) VALUES
(1, 1, 'New Cairo Station A', 30.025000, 31.475000, 12, 'active'),
(2, 2, 'Capital Station B', 30.015000, 31.735000, 10, 'active'),
(3, 3, 'Heliopolis Station C', 30.100000, 31.325000, 8, 'active');

INSERT INTO parking_zones
(zone_id, area_id, station_id, name, boundary_geo, parking_allowed, rule_note) VALUES
(1, 1, 1, 'New Cairo Parking Zone', 'DEMO_PARKING_BOUNDARY_A', TRUE, 'Parking permitted inside zone.'),
(2, 2, 2, 'Capital Parking Zone', 'DEMO_PARKING_BOUNDARY_B', TRUE, 'Use designated parking spots.'),
(3, 3, NULL, 'Heliopolis Restricted Zone', 'DEMO_PARKING_BOUNDARY_C', FALSE, 'Do not end a ride here.');

INSERT INTO bikes
(bike_id, company_id, station_id, plate_id, status, battery_level,
 km_since_maintenance, last_maintenance_date, is_locked) VALUES
(1, 1, 1, 'BIKE-0001', 'available', 88, 125.50, '2026-10-30', TRUE),
(2, 2, 2, 'BIKE-0002', 'maintenance', 20, 510.00, '2026-09-10', TRUE),
(3, 3, 3, 'BIKE-0003', 'available', 75, 45.00, '2026-11-05', TRUE);

INSERT INTO pricing_rules
(rule_id, admin_id, unlock_fee, per_minute_rate, other_charges, effective_from, active) VALUES
(1, 3, 10.00, 2.50, 0.00, '2026-10-01 00:00:00', TRUE),
(2, 3, 12.00, 3.00, 0.00, '2026-10-15 00:00:00', TRUE),
(3, 3, 8.00, 2.00, 0.00, '2026-08-01 00:00:00', FALSE);

INSERT INTO payment_methods
(method_id, user_id, provider_token, card_last4, expiry, is_valid) VALUES
(1, 1, 'demo_token_mariam_001', '4242', '2028-12-31', TRUE),
(2, 2, 'demo_token_omar_002', '1111', '2028-06-30', TRUE),
(3, 1, 'demo_token_mariam_003', '1881', '2027-09-30', FALSE);

-- 2. Rentals (reference the users/bikes/stations/rules above)
INSERT INTO rentals
(rental_id, user_id, bike_id, rule_id, start_station_id, end_station_id,
 start_time, end_time, distance_km, total_cost, status, locked_at_end) VALUES
(1, 1, 1, 1, 1, 1, '2026-11-06 09:00:00', '2026-11-06 09:20:00',
 3.50, 60.00, 'completed', TRUE),
(2, 2, 3, 2, 3, 3, '2026-11-07 14:00:00', '2026-11-07 14:30:00',
 5.00, 102.00, 'completed', TRUE),
(3, 1, 3, 1, 3, NULL, '2026-11-12 12:00:00', NULL,
 0.00, 0.00, 'active', FALSE);

-- 3. Dependent tables
INSERT INTO safety_acks (ack_id, user_id, acknowledged_at, guideline_version) VALUES
(1, 1, '2026-11-01 09:05:00', 'v1.0'),
(2, 2, '2026-11-02 10:05:00', 'v1.0'),
(3, 4, '2026-11-03 08:35:00', 'v1.0');

INSERT INTO notifications
(notification_id, user_id, type, channel, message, sent_at) VALUES
(1, 1, 'ride', 'app', 'Your ride has ended successfully.', '2026-11-06 09:20:10'),
(2, 2, 'payment', 'email', 'A payment attempt failed. Please retry.', '2026-11-07 14:30:10'),
(3, 1, 'safety', 'app', 'Please park in an approved area.', '2026-11-12 12:15:00');

INSERT INTO maintenance_tasks
(task_id, bike_id, assigned_to, trigger_type, status, created_at, completed_at) VALUES
(1, 2, 3, 'distance', 'open', '2026-11-05 09:00:00', NULL),
(2, 1, 3, 'scheduled', 'completed', '2026-10-29 08:00:00', '2026-10-30 10:00:00'),
(3, 3, NULL, 'inspection', 'open', '2026-11-12 08:00:00', NULL);

INSERT INTO bike_access_attempts
(attempt_id, bike_id, user_id, rental_id, attempt_type, status, failure_reason, attempted_at) VALUES
(1, 1, 1, 1, 'unlock', 'success', NULL, '2026-11-06 08:59:50'),
(2, 3, 2, 2, 'lock', 'success', NULL, '2026-11-07 14:30:00'),
(3, 3, 1, 3, 'lock', 'failed', 'Lock sensor did not confirm engagement.', '2026-11-12 12:18:00');

INSERT INTO routes
(route_id, rental_id, destination, path_geo, est_minutes, battery_sufficient) VALUES
(1, 1, 'New Cairo Station A', 'DEMO_PATH_RENTAL_1', 20, TRUE),
(2, 2, 'Heliopolis Station C', 'DEMO_PATH_RENTAL_2', 30, TRUE),
(3, 3, 'Nearby approved parking', 'DEMO_PATH_RENTAL_3', 15, TRUE);

INSERT INTO payments
(payment_id, rental_id, method_id, amount, status, provider_ref, auth_status, attempted_at) VALUES
(1, 1, 1, 60.00, 'paid', 'DEMO-PAY-001', 'approved', '2026-11-06 09:21:00'),
(2, 2, 2, 102.00, 'failed', 'DEMO-PAY-002', 'declined', '2026-11-07 14:31:00'),
(3, 2, 2, 72.00, 'paid', 'DEMO-PAY-003', 'approved', '2026-11-08 10:00:00');

INSERT INTO penalties (penalty_id, rental_id, reason, amount, applied_at) VALUES
(1, 2, 'Parking outside permitted area', 30.00, '2026-11-07 14:32:00'),
(2, 1, 'Late return warning fee', 10.00, '2026-11-06 09:25:00'),
(3, 2, 'Temporary zone violation', 15.00, '2026-11-07 14:33:00');

INSERT INTO support_requests
(support_id, user_id, rental_id, resolved_by, category, message, status, created_at) VALUES
(1, 2, 2, 3, 'payment', 'I need help with my failed payment.', 'resolved', '2026-11-07 15:00:00'),
(2, 1, 3, NULL, 'lock', 'Bike lock failed at the end of the ride.', 'open', '2026-11-12 12:20:00'),
(3, 1, 1, 3, 'ride', 'Please verify my ride history.', 'resolved', '2026-11-06 10:00:00');

INSERT INTO damage_reports
(report_id, user_id, bike_id, reference_no, description, latitude, longitude, reported_at) VALUES
(1, 2, 2, 'DMG-2026-001', 'Brake lever feels loose.', 30.015000, 31.735000, '2026-11-07 16:00:00'),
(2, 1, 1, 'DMG-2026-002', 'Rear light is not working.', 30.025000, 31.475000, '2026-11-06 09:40:00'),
(3, 1, 3, 'DMG-2026-003', 'Minor scratch on handlebar.', 30.100000, 31.325000, '2026-11-12 12:25:00');

INSERT INTO feedback (feedback_id, rental_id, user_id, rating, comment) VALUES
(1, 1, 1, 5, 'Smooth ride and easy return.'),
(2, 2, 2, 3, 'Good ride, but payment was confusing.');

INSERT INTO kpi_reports
(report_id, company_id, quarter, kpi_data, generated_at) VALUES
(1, 1, '2026-Q3', '{"rentals": 140, "revenue_egp": 7200}', '2026-10-02 09:00:00'),
(2, 2, '2026-Q3', '{"rentals": 110, "revenue_egp": 5600}', '2026-10-02 09:10:00'),
(3, 3, '2026-Q3', '{"rentals": 90, "revenue_egp": 4100}', '2026-10-02 09:20:00');

INSERT INTO disputes
(dispute_id, user_id, penalty_id, payment_id, support_id, evidence, status, decision) VALUES
(1, 2, 1, NULL, 1, 'I parked inside the marked boundary.', 'open', NULL),
(2, 2, NULL, 2, 1, 'Payment provider declined transaction.', 'reviewing', NULL),
(3, 1, 2, 1, 3, 'Please reconsider the late return fee.', 'resolved', 'Fee upheld.');

-- 4. Reset SERIAL counters after explicit PK values.
-- This ensures later INSERTs without IDs generate NEW IDs instead of reusing 1.
SELECT setval(pg_get_serial_sequence('public.companies','company_id'), (SELECT MAX(company_id) FROM companies));
SELECT setval(pg_get_serial_sequence('public.service_areas','area_id'), (SELECT MAX(area_id) FROM service_areas));
SELECT setval(pg_get_serial_sequence('public.service_policies','policy_id'), (SELECT MAX(policy_id) FROM service_policies));
SELECT setval(pg_get_serial_sequence('public.users','user_id'), (SELECT MAX(user_id) FROM users));
SELECT setval(pg_get_serial_sequence('public.stations','station_id'), (SELECT MAX(station_id) FROM stations));
SELECT setval(pg_get_serial_sequence('public.parking_zones','zone_id'), (SELECT MAX(zone_id) FROM parking_zones));
SELECT setval(pg_get_serial_sequence('public.bikes','bike_id'), (SELECT MAX(bike_id) FROM bikes));
SELECT setval(pg_get_serial_sequence('public.pricing_rules','rule_id'), (SELECT MAX(rule_id) FROM pricing_rules));
SELECT setval(pg_get_serial_sequence('public.payment_methods','method_id'), (SELECT MAX(method_id) FROM payment_methods));
SELECT setval(pg_get_serial_sequence('public.rentals','rental_id'), (SELECT MAX(rental_id) FROM rentals));
SELECT setval(pg_get_serial_sequence('public.safety_acks','ack_id'), (SELECT MAX(ack_id) FROM safety_acks));
SELECT setval(pg_get_serial_sequence('public.notifications','notification_id'), (SELECT MAX(notification_id) FROM notifications));
SELECT setval(pg_get_serial_sequence('public.maintenance_tasks','task_id'), (SELECT MAX(task_id) FROM maintenance_tasks));
SELECT setval(pg_get_serial_sequence('public.bike_access_attempts','attempt_id'), (SELECT MAX(attempt_id) FROM bike_access_attempts));
SELECT setval(pg_get_serial_sequence('public.routes','route_id'), (SELECT MAX(route_id) FROM routes));
SELECT setval(pg_get_serial_sequence('public.payments','payment_id'), (SELECT MAX(payment_id) FROM payments));
SELECT setval(pg_get_serial_sequence('public.penalties','penalty_id'), (SELECT MAX(penalty_id) FROM penalties));
SELECT setval(pg_get_serial_sequence('public.support_requests','support_id'), (SELECT MAX(support_id) FROM support_requests));
SELECT setval(pg_get_serial_sequence('public.damage_reports','report_id'), (SELECT MAX(report_id) FROM damage_reports));
SELECT setval(pg_get_serial_sequence('public.feedback','feedback_id'), (SELECT MAX(feedback_id) FROM feedback));
SELECT setval(pg_get_serial_sequence('public.kpi_reports','report_id'), (SELECT MAX(report_id) FROM kpi_reports));
SELECT setval(pg_get_serial_sequence('public.disputes','dispute_id'), (SELECT MAX(dispute_id) FROM disputes));

COMMIT;

-- 5. Verification: this should report 22 rows, one per table.
SELECT 'companies' AS table_name, COUNT(*) AS row_count FROM companies
UNION ALL SELECT 'service_areas', COUNT(*) FROM service_areas
UNION ALL SELECT 'service_policies', COUNT(*) FROM service_policies
UNION ALL SELECT 'users', COUNT(*) FROM users
UNION ALL SELECT 'stations', COUNT(*) FROM stations
UNION ALL SELECT 'parking_zones', COUNT(*) FROM parking_zones
UNION ALL SELECT 'bikes', COUNT(*) FROM bikes
UNION ALL SELECT 'pricing_rules', COUNT(*) FROM pricing_rules
UNION ALL SELECT 'payment_methods', COUNT(*) FROM payment_methods
UNION ALL SELECT 'rentals', COUNT(*) FROM rentals
UNION ALL SELECT 'safety_acks', COUNT(*) FROM safety_acks
UNION ALL SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL SELECT 'maintenance_tasks', COUNT(*) FROM maintenance_tasks
UNION ALL SELECT 'bike_access_attempts', COUNT(*) FROM bike_access_attempts
UNION ALL SELECT 'routes', COUNT(*) FROM routes
UNION ALL SELECT 'payments', COUNT(*) FROM payments
UNION ALL SELECT 'penalties', COUNT(*) FROM penalties
UNION ALL SELECT 'support_requests', COUNT(*) FROM support_requests
UNION ALL SELECT 'damage_reports', COUNT(*) FROM damage_reports
UNION ALL SELECT 'feedback', COUNT(*) FROM feedback
UNION ALL SELECT 'kpi_reports', COUNT(*) FROM kpi_reports
UNION ALL SELECT 'disputes', COUNT(*) FROM disputes
ORDER BY table_name;

-- Relationship verification: riders, bikes and rental statuses.
SELECT r.rental_id, u.full_name AS rider, b.plate_id AS bike,
       r.status AS rental_status, r.total_cost
FROM rentals r
JOIN users u ON u.user_id = r.user_id
JOIN bikes b ON b.bike_id = r.bike_id
ORDER BY r.rental_id;

select * from users