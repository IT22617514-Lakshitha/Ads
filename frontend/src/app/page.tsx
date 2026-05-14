"use client";
import { useState } from "react";

const ADS = [
  { id: 1, title: "Full Service | Homagama", description: "4000/=. Full Service | Boddy Massage | B 2 B | ☆♥︎ ♻️Hi Dear ♻️I’m.....Chaya ♻️38 years old", price: "4000", location: "Homagama", category: "Spa & Wellness", time: "10h ago", views: "754", likes: 0, verified: true, banner: "from-purple-900 to-indigo-900" },
  { id: 2, title: "🥰Full Service Rs 4500🥰", description: "👉 Rs 4500/= Full Service Maharagama , මහරගම , Abuldeniya ඇබුල්දෙනිය 💠I'm Maya 💠39 years old", price: "4500", location: "Maharagama", category: "Girls Personal", time: "10h ago", views: "412", likes: 1, verified: true, banner: "from-pink-900 to-purple-900" },
  { id: 3, title: "💗4500/= With Room🚩 Panadura", description: "💗4500/= With Room🚩 Panadura , Wadduwa , Kaluthara 🙏HI 🧜Im NISHA 🧜 28 years old Hot Girl", price: "4500", location: "Panadura", category: "Girls Personal", time: "10h ago", views: "495.7K", likes: 408, verified: true, banner: "from-indigo-900 to-blue-900" },
  { id: 4, title: "🪷🌸 minuwangoda Full service", description: "🪷🌸 Full service මිනුවන්ගොඩ ? katunayaka gampha ,Live Cam OK 📱 ❤️teesha", price: "Contact", location: "Minuwangoda", category: "Shemale Personal", time: "10h ago", views: "335", likes: 0, verified: false, banner: "from-fuchsia-900 to-pink-900" },
  { id: 5, title: "massage with Rosey and Foreigner", description: "Hi I’m rose 🌹 I’m 24 Slim and real picture Come and try me for a massage I have 2 foreigner friends", price: "Contact", location: "Colombo", category: "Spa & Wellness", time: "10h ago", views: "689", likes: 1, verified: false, banner: "from-orange-900 to-red-900" },
  { id: 6, title: "❤️ Threesome And Single Service ❤️", description: "💙 We are married couple. Maleesha (35y) and Ashen(38y). We offer our service for males, females and couples.", price: "Contact", location: "Colombo", category: "Live Cam", time: "10h ago", views: "12.3K", likes: 18, verified: true, banner: "from-cyan-900 to-teal-900" },
];

const CATEGORIES = ["All", "Girls Personal", "Spa & Wellness", "Live Cam", "Shemale Personal", "Real Estate", "Vehicles"];

const STEPS = [
  { icon: "📝", title: "Post an Ad", desc: "Create an account and post your ad in minutes. Add photos and details to attract buyers." },
  { icon: "🔎", title: "Get Discovered", desc: "Your ad will be visible to thousands of daily visitors across Sri Lanka." },
  { icon: "💬", title: "Connect", desc: "Interested parties will contact you directly via phone or our secure messaging system." },
];

const STATS = [
  { value: "1.4M+", label: "Monthly Views" },
  { value: "150k+",  label: "Active Ads" },
  { value: "100%",   label: "Safe & Verified" },
  { value: "24/7",   label: "Customer Support" },
];

function InitialCircle({ initials, gradient }: { initials: string; gradient: string }) {
  return (
    <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${gradient} text-white font-bold text-xl`}>
      {initials}
    </div>
  );
}

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = ADS.filter(ad => {
    const matchesCategory = activeCategory === "All" || ad.category === activeCategory;
    const matchesSearch = ad.title.toLowerCase().includes(searchQuery.toLowerCase()) || ad.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div style={{ background: "var(--bg-base)", minHeight: "100vh" }}>
      {/* ── Navbar ── */}
      <header className="glass" style={{ position: "sticky", top: 0, zIndex: 50, borderBottom: "1px solid var(--border-subtle)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <a href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--grad-main)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>✦</div>
            <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, fontSize: "1.125rem", color: "var(--text-primary)" }}>
              Sri <span className="gradient-text">Hub</span>
            </span>
          </a>
          <nav style={{ display: "flex", gap: 32, alignItems: "center" }}>
            <a href="#ads" className="nav-link" style={{ display: window?.innerWidth < 640 ? "none" : undefined }}>All Ads</a>
            <a href="#how-it-works" className="nav-link" style={{ display: window?.innerWidth < 640 ? "none" : undefined }}>How It Works</a>
            <a href="/login" className="btn-secondary btn-sm">Log In</a>
            <a href="/post-ad" className="btn-primary btn-sm">Post Ad Free</a>
          </nav>
        </div>
      </header>

      {/* ── Hero ── */}
      <section className="hero-bg" style={{ padding: "100px 24px 80px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: "10%", left: "10%", width: 400, height: 400, borderRadius: "50%", background: "#a855f7", filter: "blur(120px)", opacity: 0.2, pointerEvents: "none" }} />
        <div style={{ position: "absolute", top: "20%", right: "10%", width: 300, height: 300, borderRadius: "50%", background: "#ec4899", filter: "blur(100px)", opacity: 0.15, pointerEvents: "none" }} />
        <div style={{ position: "relative", zIndex: 1, maxWidth: 800, margin: "0 auto" }}>
          <span className="badge badge-new animate-fade-in-up" style={{ marginBottom: 20, display: "inline-flex" }}>
            ✦ Sri Lanka&apos;s #1 Classifieds Platform
          </span>
          <h1 className="animate-fade-in-up delay-100" style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "clamp(2.2rem, 6vw, 4rem)", fontWeight: 900, lineHeight: 1.1, marginTop: 16, marginBottom: 20, color: "var(--text-primary)" }}>
            Discover the Best<br />
            <span className="gradient-text">Local Ads in Sri Lanka</span>
          </h1>
          <p className="animate-fade-in-up delay-200" style={{ fontSize: "1.125rem", color: "var(--text-secondary)", maxWidth: 560, margin: "0 auto 36px", lineHeight: 1.7 }}>
            Find anything from personal ads and services to real estate and vehicles. Fast, simple, and trusted by locals.
          </p>
          
          <div className="animate-fade-in-up delay-300" style={{ display: "flex", gap: 12, justifyContent: "center", maxWidth: 600, margin: "0 auto" }}>
            <input 
              type="text" 
              className="input" 
              placeholder="Search for anything (e.g., 'Spa Colombo')" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ flex: 1, padding: "16px 24px", fontSize: "1.05rem" }}
            />
            <a href="#ads" className="btn-primary" style={{ padding: "16px 32px" }}>
              Search
            </a>
          </div>
        </div>
      </section>

      {/* ── Categories Scroll ── */}
      <section style={{ padding: "24px", borderTop: "1px solid var(--border-subtle)", borderBottom: "1px solid var(--border-subtle)", background: "var(--bg-surface)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", overflowX: "auto", display: "flex", gap: 12, paddingBottom: 8 }}>
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: "10px 24px", borderRadius: 9999, border: "1px solid",
                  borderColor: activeCategory === cat ? "var(--accent-primary)" : "var(--border-default)",
                  background: activeCategory === cat ? "rgba(168,85,247,0.15)" : "var(--bg-base)",
                  color: activeCategory === cat ? "var(--accent-primary)" : "var(--text-secondary)",
                  fontWeight: 600, fontSize: "0.95rem", cursor: "pointer",
                  transition: "all 0.2s ease", whiteSpace: "nowrap"
                }}
              >{cat}</button>
            ))}
        </div>
      </section>

      {/* ── Ads Feed ── */}
      <section id="ads" style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "clamp(1.5rem,3vw,2rem)", fontWeight: 800, color: "var(--text-primary)" }}>
              {activeCategory === "All" ? "Latest Ads" : `${activeCategory} Ads`}
            </h2>
            <span style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>Showing {filtered.length} results</span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 24 }}>
            {filtered.map((ad) => (
              <div key={ad.id} className="card" style={{ cursor: "pointer", display: "flex", flexDirection: "column" }}>
                <div style={{ padding: "24px", flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
                    <span className="badge badge-free">{ad.category}</span>
                    <span className="badge badge-premium">
                      {ad.price === "Contact" ? "Contact" : `Rs. ${ad.price}`}
                    </span>
                  </div>
                  <h3 style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--text-primary)", marginBottom: 8, lineHeight: 1.4 }} className="truncate-2">
                    {ad.title}
                  </h3>
                  <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: 20, lineHeight: 1.5 }} className="truncate-3">
                    {ad.description}
                  </p>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto", paddingTop: 16, borderTop: "1px solid var(--border-subtle)", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span>📍</span> {ad.location}
                    </div>
                    <div>{ad.time}</div>
                  </div>
                </div>
                <div style={{ padding: "16px 24px", background: "var(--bg-surface)", borderTop: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                   <div style={{ display: "flex", gap: 12, fontSize: "0.8rem", color: "var(--text-muted)" }}>
                     <span>👁️ {ad.views}</span>
                     <span>❤️ {ad.likes}</span>
                   </div>
                   {ad.verified && <span className="badge badge-new" style={{ fontSize: "0.7rem" }}>✓ Verified</span>}
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "80px 20px", color: "var(--text-muted)", background: "var(--bg-surface)", borderRadius: 20, marginTop: 24, border: "1px dashed var(--border-default)" }}>
              <div style={{ fontSize: "3rem", marginBottom: 16 }}>🔍</div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 600, color: "var(--text-primary)", marginBottom: 8 }}>No ads found</h3>
              <p>Try adjusting your search or selecting a different category.</p>
            </div>
          )}
        </div>
      </section>

      {/* ── Stats ── */}
      <section style={{ padding: "48px 24px", background: "var(--bg-surface)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 16 }}>
          {STATS.map((s) => (
            <div key={s.label} style={{ textAlign: "center", padding: "20px 16px" }}>
              <div className="stat-number">{s.value}</div>
              <div style={{ marginTop: 6, fontSize: "0.875rem", color: "var(--text-secondary)" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How It Works ── */}
      <section id="how-it-works" style={{ padding: "80px 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "clamp(1.8rem,4vw,2.75rem)", fontWeight: 800, color: "var(--text-primary)", marginBottom: 12 }}>
              How to <span className="gradient-text">Post an Ad</span>
            </h2>
            <p style={{ color: "var(--text-secondary)", maxWidth: 440, margin: "0 auto" }}>
              Selling or offering a service? Post your ad today and get responses fast.
            </p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: 24 }}>
            {STEPS.map((step, i) => (
              <div key={i} className="tier-card" style={{ textAlign: "center" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: 16 }}>{step.icon}</div>
                <div style={{ width: 28, height: 28, borderRadius: "50%", background: "var(--grad-main)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: "0.8rem", fontWeight: 700, color: "#fff" }}>{i + 1}</div>
                <h3 style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--text-primary)", marginBottom: 10 }}>{step.title}</h3>
                <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Post Ad CTA ── */}
      <section style={{ padding: "40px 24px 80px" }}>
        <div style={{ maxWidth: 800, margin: "0 auto" }}>
          <div className="tier-card featured" style={{ textAlign: "center", padding: "56px 40px" }}>
            <div style={{ fontSize: "3rem", marginBottom: 16 }}>✨</div>
            <h2 style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontSize: "clamp(1.6rem,4vw,2.25rem)", fontWeight: 800, color: "var(--text-primary)", marginBottom: 12 }}>
              Have Something to Offer?
            </h2>
            <p style={{ color: "var(--text-secondary)", marginBottom: 32, fontSize: "1rem", maxWidth: 500, margin: "0 auto 32px" }}>
              Reach thousands of people looking for services, real estate, personal ads, and more across Sri Lanka.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <a href="/post-ad" className="btn-primary" style={{ padding: "14px 32px", fontSize: "1rem" }}>
                Post Your Ad Free
              </a>
              <a href="/agents" className="btn-secondary" style={{ padding: "14px 32px", fontSize: "1rem" }}>
                Contact Agents
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ padding: "32px 24px", borderTop: "1px solid var(--border-subtle)", textAlign: "center", background: "var(--bg-surface)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <span style={{ fontFamily: "'Plus Jakarta Sans',sans-serif", fontWeight: 800, color: "var(--text-primary)" }}>
            ✦ Sri <span className="gradient-text">Hub</span>
          </span>
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            {["Terms of Service", "Privacy Policy", "Refund Policy", "Contact Us", "FAQ"].map(link => (
              <a key={link} href="#" style={{ color: "var(--text-muted)", fontSize: "0.85rem", textDecoration: "none" }}
                onMouseEnter={e => (e.currentTarget.style.color = "var(--text-secondary)")}
                onMouseLeave={e => (e.currentTarget.style.color = "var(--text-muted)")}
              >{link}</a>
            ))}
          </div>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>© 2026 Sri Hub. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}

