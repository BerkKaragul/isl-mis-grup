"use client";

import { useEffect, useState } from "react";
import { supabase, isConfigured } from "@/lib/supabaseClient";

// ---- helpers ---------------------------------------------------------------
// Supabase returns nested relations as an object (to-one) but typings can vary;
// this normalises to a single record regardless.
function one(rel: any) {
  return Array.isArray(rel) ? rel[0] : rel;
}
function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(n);
}
function dateShort(s: string) {
  if (!s) return "—";
  const d = new Date(s);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

type Totals = {
  meals: number;
  co2: number;
  food: number;
  listings: number;
  ngos: number;
};

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [listings, setListings] = useState<any[]>([]);
  const [ngos, setNgos] = useState<any[]>([]);
  const [totals, setTotals] = useState<Totals>({
    meals: 0,
    co2: 0,
    food: 0,
    listings: 0,
    ngos: 0,
  });

  useEffect(() => {
    if (!isConfigured || !supabase) {
      setLoading(false);
      return;
    }

    (async () => {
      try {
        const [listingRes, ngoRes, impactRes] = await Promise.all([
          supabase
            .from("surplus_listing")
            .select(
              `listing_id, title, quantity_kg, status, expiry_datetime, ai_quality_score,
               sme:sme_id ( organisation:org_id ( org_name, address_district ) ),
               food_category:food_category_id ( category_name )`
            )
            .order("created_at", { ascending: false })
            .limit(15),
          supabase
            .from("ngo")
            .select(
              `ngo_id, ngo_category, storage_capacity_kg, current_stock_kg, cold_storage,
               organisation:org_id ( org_name, address_district )`
            )
            .limit(12),
          supabase
            .from("impact_record")
            .select("food_kg_diverted, co2_saved_kg, meals_equivalent"),
        ]);

        if (listingRes.error) throw listingRes.error;
        if (ngoRes.error) throw ngoRes.error;
        if (impactRes.error) throw impactRes.error;

        const impact = impactRes.data || [];
        setListings(listingRes.data || []);
        setNgos(ngoRes.data || []);
        setTotals({
          meals: impact.reduce((s, r: any) => s + Number(r.meals_equivalent || 0), 0),
          co2: impact.reduce((s, r: any) => s + Number(r.co2_saved_kg || 0), 0),
          food: impact.reduce((s, r: any) => s + Number(r.food_kg_diverted || 0), 0),
          listings: (listingRes.data || []).length,
          ngos: (ngoRes.data || []).length,
        });
      } catch (e: any) {
        setError(e?.message || "Failed to load data from Supabase.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            Eco<span>Feed</span>
          </div>
          <div className="live">
            <span className="dot" />
            Live dashboard · Group 13
          </div>
        </div>
      </header>

      <section className="hero">
        <div className="wrap">
          <h1>Turning surplus food into served meals.</h1>
          <p className="sub">
            A live view of the EcoFeed network — surplus listings, partner NGOs,
            and the measured impact of every completed donation.
          </p>

          <div className="stats">
            <div className="stat">
              <div className="num">{fmt(totals.meals)}</div>
              <div className="lbl">Meals served</div>
            </div>
            <div className="stat">
              <div className="num">{fmt(totals.co2)} kg</div>
              <div className="lbl">CO₂ saved</div>
            </div>
            <div className="stat">
              <div className="num">{fmt(totals.food)} kg</div>
              <div className="lbl">Food diverted</div>
            </div>
            <div className="stat">
              <div className="num">{fmt(totals.ngos)}</div>
              <div className="lbl">Partner NGOs</div>
            </div>
          </div>
        </div>
      </section>

      <main className="wrap">
        {!isConfigured ? (
          <div className="main" style={{ gridTemplateColumns: "1fr" }}>
            <div className="notice">
              <p style={{ fontSize: 18, marginBottom: 10 }}>
                <strong>Almost there — add your Supabase keys.</strong>
              </p>
              <p>
                Create a <code>.env.local</code> file (copy{" "}
                <code>.env.local.example</code>) and set{" "}
                <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
                <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>. On Vercel, add the
                same two variables under Project Settings → Environment
                Variables, then redeploy.
              </p>
            </div>
          </div>
        ) : (
          <div className="main">
            {/* ---- listings ---- */}
            <div>
              <div className="section-head">
                <h2>Surplus listings</h2>
                <span className="count">
                  {loading ? "loading…" : `${listings.length} shown`}
                </span>
              </div>

              {error && (
                <div className="notice">
                  <strong>Couldn’t load data.</strong>
                  <p style={{ marginTop: 8 }}>{error}</p>
                  <p style={{ marginTop: 8, fontSize: 13 }}>
                    Tip: make sure the schema is created and public read access
                    is allowed (see <code>sql/enable_public_read.sql</code>).
                  </p>
                </div>
              )}

              {loading && !error && (
                <>
                  <div className="skeleton" />
                  <div className="skeleton" />
                  <div className="skeleton" />
                </>
              )}

              {!loading && !error && listings.length === 0 && (
                <div className="notice">
                  <strong>No listings yet.</strong>
                  <p style={{ marginTop: 8 }}>
                    Run <code>sql/seed_sample_data.sql</code> in Supabase, or add
                    rows in the Table Editor, and refresh.
                  </p>
                </div>
              )}

              {!loading &&
                !error &&
                listings.map((l) => {
                  const org = one(one(l.sme)?.organisation);
                  const cat = one(l.food_category);
                  return (
                    <div className="card" key={l.listing_id}>
                      <div className="card-top">
                        <div>
                          <div className="card-title">{l.title}</div>
                          <div className="card-meta">
                            <span>
                              <b>{org?.org_name || "Unknown SME"}</b>
                            </span>
                            {org?.address_district && (
                              <span>{org.address_district}</span>
                            )}
                            {cat?.category_name && (
                              <span>{cat.category_name}</span>
                            )}
                            <span>Best before {dateShort(l.expiry_datetime)}</span>
                            {l.ai_quality_score != null && (
                              <span>
                                AI quality{" "}
                                <b>
                                  {Math.round(Number(l.ai_quality_score) * 100)}%
                                </b>
                              </span>
                            )}
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div className="qty">{l.quantity_kg} kg</div>
                          <div style={{ marginTop: 8 }}>
                            <span className={`pill ${l.status}`}>
                              {String(l.status).replace("_", " ")}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>

            {/* ---- ngos ---- */}
            <div>
              <div className="section-head">
                <h2>Partner NGOs</h2>
                <span className="count">
                  {loading ? "" : `${ngos.length}`}
                </span>
              </div>

              <div className="panel">
                {loading && (
                  <>
                    <div className="skeleton" style={{ height: 48 }} />
                    <div className="skeleton" style={{ height: 48 }} />
                  </>
                )}

                {!loading && ngos.length === 0 && (
                  <p style={{ color: "var(--muted)", fontSize: 14 }}>
                    No NGOs registered yet.
                  </p>
                )}

                {!loading &&
                  ngos.map((n) => {
                    const org = one(n.organisation);
                    return (
                      <div className="ngo-row" key={n.ngo_id}>
                        <div>
                          <div className="ngo-name">
                            {org?.org_name || "NGO"}
                          </div>
                          <div className="ngo-sub">
                            {n.ngo_category}
                            {org?.address_district
                              ? ` · ${org.address_district}`
                              : ""}
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div className="tag">
                            {n.cold_storage ? "Cold storage" : "Ambient"}
                          </div>
                          <div className="ngo-sub" style={{ marginTop: 4 }}>
                            {fmt(Number(n.current_stock_kg))}/
                            {fmt(Number(n.storage_capacity_kg))} kg
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>

              <div className="panel">
                <div className="section-head" style={{ marginBottom: 8 }}>
                  <h2 style={{ fontSize: 18 }}>How this works</h2>
                </div>
                <p style={{ fontSize: 14, color: "var(--muted)" }}>
                  Every card above is a live row from the EcoFeed Supabase
                  database. SMEs post surplus, the AI matching engine ranks NGOs,
                  and completed deliveries feed the impact totals in the banner.
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="foot">
        <div className="wrap">
          <b>EcoFeed</b> · AI-Driven Food Waste Redistribution Network · Group 13
          · ISL 343E — Management Information Systems · Data: Supabase ·
          Hosting: Vercel
        </div>
      </footer>
    </>
  );
}
