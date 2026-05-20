-- ============================================================================
--  EcoFeed — Public READ access for the live dashboard
-- ----------------------------------------------------------------------------
--  The dashboard connects with the public anon/publishable key. This script
--  turns ON Row Level Security and adds a READ-ONLY (SELECT) policy for the
--  anon role on every table — so the dashboard can read data, but nobody can
--  insert/update/delete through the public API.
--
--  Run this AFTER ecofeed_schema.sql, in the Supabase SQL Editor.
--  (If you skip this and leave RLS disabled, the dashboard still works, but
--   Supabase will warn that the tables are fully "unrestricted".)
-- ============================================================================

-- Make sure the public anon role may reach the schema and read tables.
-- (Supabase usually grants this already; included so the script is self-sufficient.)
GRANT USAGE ON SCHEMA public TO anon;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'person','organisation','food_category','sme','ngo',
    'sme_user','ngo_representative','volunteer_driver','admin_user',
    'surplus_listing','ngo_need_profile','donation_match','delivery',
    'impact_record','compliance_checklist','notification'
  ]
  LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', t);
    EXECUTE format('DROP POLICY IF EXISTS "public read %1$s" ON %1$I;', t);
    EXECUTE format(
      'CREATE POLICY "public read %1$s" ON %1$I FOR SELECT TO anon USING (true);',
      t
    );
  END LOOP;
END $$;

-- Done. Every table now allows public SELECT only.
