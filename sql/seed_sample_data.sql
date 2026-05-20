-- ============================================================================
--  EcoFeed — Sample seed data (so the dashboard isn't empty)
-- ----------------------------------------------------------------------------
--  Run AFTER ecofeed_schema.sql. Realistic Istanbul-flavoured demo rows that
--  exercise the full chain: organisation -> sme/ngo -> person -> sme_user ->
--  listing -> match -> delivery -> impact_record.
--  Safe to run on a fresh database created by ecofeed_schema.sql.
-- ============================================================================

-- People ---------------------------------------------------------------------
INSERT INTO person (first_name, last_name, email, password_hash) VALUES
  ('Seray',  'Öztürk',   'seray@bakery.com',  'demo_hash'),
  ('Arda',   'Akarsu',   'arda@market.com',   'demo_hash'),
  ('Veli',   'Döloğlu',  'veli@foodbank.org', 'demo_hash'),
  ('Jalil',  'Nazarli',  'jalil@kitchen.org', 'demo_hash');

-- Organisations --------------------------------------------------------------
INSERT INTO organisation (org_name, org_type, address_street, address_district, address_city, contact_email, latitude, longitude, is_verified) VALUES
  ('İstanbul Ekmek A.Ş.',      'SME', 'Bağdat Cad. 12',  'Kadıköy',   'İstanbul', 'info@ekmek.com',     40.9905, 29.0250, TRUE),
  ('Yeşil Market',             'SME', 'İstiklal Cad. 88','Beyoğlu',   'İstanbul', 'info@yesilmarket.com',41.0335, 28.9778, TRUE),
  ('Umut Gıda Bankası',        'NGO', 'Fatih Cad. 3',    'Fatih',     'İstanbul', 'iletisim@umutgida.org',41.0186, 28.9398, TRUE),
  ('Komşu Aşevi',              'NGO', 'Halaskargazi 21', 'Şişli',     'İstanbul', 'info@komsuasevi.org', 41.0602, 28.9877, TRUE);

-- SME / NGO subclasses -------------------------------------------------------
INSERT INTO sme (org_id, business_category, avg_daily_surplus_kg, tax_exempt_flag, onboarding_date) VALUES
  (1, 'Bakery',      18.0, TRUE, '2026-02-01'),
  (2, 'Supermarket', 35.0, TRUE, '2026-02-10');

INSERT INTO ngo (org_id, ngo_category, storage_capacity_kg, current_stock_kg, cold_storage, service_area_radius_km, avg_beneficiaries) VALUES
  (3, 'Food Bank',         800.0, 240.0, TRUE,  10.0, 320),
  (4, 'Community Kitchen', 200.0,  60.0, FALSE,  5.0, 140);

-- Users ----------------------------------------------------------------------
INSERT INTO sme_user (person_id, sme_id, role) VALUES
  (1, 1, 'owner'),
  (2, 2, 'manager');

INSERT INTO ngo_representative (person_id, ngo_id, designation) VALUES
  (3, 1, 'Logistics Lead'),
  (4, 2, 'Coordinator');

-- Food taxonomy (self-referencing) -------------------------------------------
INSERT INTO food_category (category_name) VALUES ('Bakery'), ('Produce'), ('Dairy');
INSERT INTO food_category (category_name, parent_id) VALUES
  ('Bread', 1),
  ('Vegetables', 2),
  ('Milk', 3);

-- Surplus listings -----------------------------------------------------------
INSERT INTO surplus_listing
  (sme_id, smeuser_id, food_category_id, title, quantity_kg, expiry_datetime, pickup_deadline, pickup_address, pickup_latitude, pickup_longitude, status, requires_cold, ai_quality_score) VALUES
  (1, 1, 4, '40 unsold sourdough loaves',       12.5, NOW() + INTERVAL '18 hour', NOW() + INTERVAL '5 hour',  'Bağdat Cad. 12',  40.9905, 29.0250, 'open',       FALSE, 0.94),
  (1, 1, 1, 'Assorted pastries (end of day)',    6.0,  NOW() + INTERVAL '12 hour', NOW() + INTERVAL '3 hour',  'Bağdat Cad. 12',  40.9905, 29.0250, 'matched',    FALSE, 0.88),
  (2, 2, 5, 'Surplus seasonal vegetables',       22.0, NOW() + INTERVAL '2 day',   NOW() + INTERVAL '8 hour',  'İstiklal Cad. 88',41.0335, 28.9778, 'in_transit', FALSE, 0.79),
  (2, 2, 6, 'Short-dated milk cartons',          15.0, NOW() + INTERVAL '1 day',   NOW() + INTERVAL '6 hour',  'İstiklal Cad. 88',41.0335, 28.9778, 'completed',  TRUE,  0.91);

-- NGO need profiles ----------------------------------------------------------
INSERT INTO ngo_need_profile (ngo_id, food_category_id, quantity_needed_kg, priority_level, valid_from) VALUES
  (1, 4, 30.0, 'high',     CURRENT_DATE),
  (1, 5, 50.0, 'medium',   CURRENT_DATE),
  (2, 6, 20.0, 'critical', CURRENT_DATE);

-- Matches --------------------------------------------------------------------
INSERT INTO donation_match (listing_id, ngo_id, confidence_score, rank, distance_km, urgency_weight, match_status, accepted_by) VALUES
  (2, 1, 0.90, 1, 3.2, 0.70, 'accepted', 1),
  (3, 1, 0.82, 1, 4.1, 0.55, 'accepted', 1),
  (4, 2, 0.93, 1, 2.0, 0.85, 'accepted', 2);

-- Deliveries -----------------------------------------------------------------
INSERT INTO delivery (match_id, delivery_status, distance_actual_km) VALUES
  (1, 'delivered', 3.4),
  (2, 'in_transit', NULL),
  (3, 'delivered', 2.1);

-- Impact records (only for completed deliveries) -----------------------------
INSERT INTO impact_record (delivery_id, food_kg_diverted, co2_saved_kg, meals_equivalent, sme_disposal_cost_saved, beneficiaries_est) VALUES
  (1, 6.0,  25.2, 20, 18.0, 18),
  (3, 15.0, 63.0, 50, 45.0, 45);

-- Done. Refresh the dashboard to see the data.
