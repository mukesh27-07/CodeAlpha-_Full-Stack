import { useState, useEffect, useCallback } from "react";

// ─── Mock Database ────────────────────────────────────────────────────────────
const DB = {
  products: [
    { id: 1, name: "Aether Wireless Headphones", category: "Audio", price: 20999, originalPrice: 26899, rating: 4.8, reviews: 1243, stock: 12, image: "🎧", description: "Studio-grade sound with 40-hour battery life and active noise cancellation. Premium leather ear cushions and titanium frame for lasting comfort.", specs: ["40hr Battery", "ANC", "Hi-Res Audio", "Foldable"] },
    { id: 2, name: "Lumina 4K Monitor", category: "Displays", price: 58799, originalPrice: 75599, rating: 4.9, reviews: 876, stock: 5, image: "🖥️", description: "32-inch 4K IPS panel with 144Hz refresh rate, HDR600, and USB-C connectivity. Color-accurate from every angle, perfect for creatives.", specs: ["32\" 4K IPS", "144Hz", "HDR600", "USB-C 90W"] },
    { id: 3, name: "Kinetic Mechanical Keyboard", category: "Peripherals", price: 15999, originalPrice: null, rating: 4.7, reviews: 2104, stock: 28, image: "⌨️", description: "Hot-swappable switches, per-key RGB, aluminum chassis. Compatible with every OS. Comes with a luxury coiled cable and artisan keycap.", specs: ["Hot-swap", "Per-Key RGB", "Aluminum", "PBT Keycaps"] },
    { id: 4, name: "Phantom Compact Camera", category: "Cameras", price: 109199, originalPrice: 125999, rating: 4.6, reviews: 432, stock: 8, image: "📷", description: "45MP full-frame sensor in a pocketable body. Weather-sealed with in-body stabilization and 8K video. The camera you'll always have with you.", specs: ["45MP Full-Frame", "8K Video", "IBIS", "Weather-Sealed"] },
    { id: 5, name: "Velocity Smartwatch", category: "Wearables", price: 33599, originalPrice: 37799, rating: 4.5, reviews: 3201, stock: 19, image: "⌚", description: "Premium titanium case, sapphire crystal display, health suite with ECG, blood oxygen, and sleep tracking. 7-day battery in a slim profile.", specs: ["Titanium", "ECG + SpO2", "7-Day Battery", "Always-On"] },
    { id: 6, name: "Nova Tablet Pro", category: "Tablets", price: 71399, originalPrice: null, rating: 4.8, reviews: 987, stock: 15, image: "📱", description: "12.9\" OLED display with 120Hz ProMotion, M3 chip, and optional cellular. Perfect for art, productivity, and entertainment.", specs: ["12.9\" OLED", "120Hz", "M3 Chip", "5G Optional"] },
    { id: 7, name: "Obsidian Wireless Charger", category: "Accessories", price: 6719, originalPrice: 8399, rating: 4.4, reviews: 654, stock: 41, image: "🔋", description: "15W Qi2 charging pad with MagSafe alignment and thermal management. Slim matte glass surface keeps your desk minimal.", specs: ["15W Qi2", "MagSafe", "Thermal Guard", "Multi-Device"] },
    { id: 8, name: "Prism USB-C Hub", category: "Accessories", price: 10919, originalPrice: null, rating: 4.7, reviews: 1876, stock: 33, image: "🔌", description: "12-in-1 hub with 4K HDMI, 10Gbps USB-A/C, SD card readers, Ethernet, and 100W passthrough. One cable to rule your desk.", specs: ["12-in-1", "4K HDMI", "10Gbps", "100W PD"] },
  ],
  users: JSON.parse(localStorage.getItem("ec_users") || "[]"),
  orders: JSON.parse(localStorage.getItem("ec_orders") || "[]"),
};

const saveDB = () => {
  localStorage.setItem("ec_users", JSON.stringify(DB.users));
  localStorage.setItem("ec_orders", JSON.stringify(DB.orders));
};

const CATEGORIES = ["All", ...new Set(DB.products.map(p => p.category))];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const formatPrice = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const Stars = ({ rating }) => {
  const full = Math.floor(rating), half = rating % 1 >= 0.5;
  return (
    <span style={{ color: "#F59E0B", fontSize: 14 }}>
      {"★".repeat(full)}{half ? "½" : ""}{"☆".repeat(5 - full - (half ? 1 : 0))}
    </span>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = {
  app: { fontFamily: "'Inter', system-ui, sans-serif", background: "#F8FAFC", minHeight: "100vh", color: "#0F172A" },
  nav: { background: "#0F172A", color: "#fff", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64, position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 12px rgba(0,0,0,0.4)" },
  navLogo: { fontFamily: "'Playfair Display', Georgia, serif", fontSize: 22, fontWeight: 700, letterSpacing: "-0.5px", cursor: "pointer", color: "#fff" },
  navRight: { display: "flex", gap: 12, alignItems: "center" },
  btn: (variant = "primary", size = "md") => ({
    padding: size === "sm" ? "6px 14px" : "10px 22px",
    borderRadius: 8,
    border: "none",
    cursor: "pointer",
    fontWeight: 600,
    fontSize: size === "sm" ? 13 : 14,
    transition: "all 0.15s",
    ...(variant === "primary" ? { background: "#F59E0B", color: "#0F172A" }
      : variant === "ghost" ? { background: "transparent", color: "#fff", border: "1px solid rgba(255,255,255,0.2)" }
      : variant === "outline" ? { background: "transparent", color: "#0F172A", border: "1px solid #CBD5E1" }
      : variant === "danger" ? { background: "#EF4444", color: "#fff" }
      : { background: "#0F172A", color: "#fff" }),
  }),
  hero: { background: "linear-gradient(135deg, #0F172A 0%, #1E293B 50%, #0F172A 100%)", color: "#fff", padding: "72px 32px", textAlign: "center" },
  heroTitle: { fontFamily: "'Playfair Display', Georgia, serif", fontSize: 52, fontWeight: 700, margin: "0 0 16px", letterSpacing: "-1px" },
  heroSub: { fontSize: 18, color: "#94A3B8", maxWidth: 480, margin: "0 auto 32px" },
  container: { maxWidth: 1200, margin: "0 auto", padding: "0 24px" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 24, padding: "32px 0" },
  card: { background: "#fff", borderRadius: 16, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.06)", transition: "all 0.2s", cursor: "pointer", border: "1px solid #E2E8F0" },
  cardImg: { height: 160, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, background: "linear-gradient(135deg, #F1F5F9, #E2E8F0)" },
  cardBody: { padding: 20 },
  badge: (color) => ({ display: "inline-block", padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: color === "amber" ? "#FEF3C7" : "#F1F5F9", color: color === "amber" ? "#92400E" : "#475569", marginBottom: 8 }),
  input: { width: "100%", padding: "10px 14px", borderRadius: 8, border: "1px solid #CBD5E1", fontSize: 14, outline: "none", boxSizing: "border-box", fontFamily: "inherit" },
  modal: { position: "fixed", inset: 0, background: "rgba(15,23,42,0.7)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 },
  modalBox: { background: "#fff", borderRadius: 20, padding: 40, width: "100%", maxWidth: 440, maxHeight: "90vh", overflowY: "auto" },
  drawer: { position: "fixed", top: 0, right: 0, bottom: 0, width: 420, background: "#fff", zIndex: 200, boxShadow: "-8px 0 40px rgba(0,0,0,0.15)", display: "flex", flexDirection: "column" },
  drawerHeader: { padding: "20px 24px", borderBottom: "1px solid #E2E8F0", display: "flex", justifyContent: "space-between", alignItems: "center" },
  tag: { display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 20, background: "#F1F5F9", fontSize: 12, fontWeight: 600, color: "#475569" },
};

// ─── Auth Modal ───────────────────────────────────────────────────────────────
function AuthModal({ onClose, onLogin }) {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const handle = () => {
    setError("");
    if (tab === "login") {
      const user = DB.users.find(u => u.email === form.email && u.password === form.password);
      if (!user) return setError("Invalid email or password.");
      onLogin(user);
    } else {
      if (!form.name || !form.email || !form.password) return setError("All fields required.");
      if (DB.users.find(u => u.email === form.email)) return setError("Email already registered.");
      const user = { id: Date.now(), name: form.name, email: form.email, password: form.password, joined: new Date().toISOString() };
      DB.users.push(user);
      saveDB();
      onLogin(user);
    }
  };

  return (
    <div style={S.modal} onClick={onClose}>
      <div style={S.modalBox} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
          {["login", "register"].map(t => (
            <button key={t} onClick={() => setTab(t)} style={{ ...S.btn(tab === t ? "dark" : "outline"), flex: 1 }}>
              {t === "login" ? "Sign In" : "Create Account"}
            </button>
          ))}
        </div>
        <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 26, margin: "0 0 8px" }}>
          {tab === "login" ? "Welcome back" : "Join Aether Store"}
        </h2>
        <p style={{ color: "#64748B", fontSize: 14, margin: "0 0 24px" }}>
          {tab === "login" ? "Sign in to your account to continue." : "Create an account to start shopping."}
        </p>
        {tab === "register" && (
          <div style={{ marginBottom: 14 }}>
            <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Full Name</label>
            <input style={S.input} placeholder="Jane Smith" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
          </div>
        )}
        <div style={{ marginBottom: 14 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Email</label>
          <input style={S.input} type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
        </div>
        <div style={{ marginBottom: 20 }}>
          <label style={{ fontSize: 13, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 }}>Password</label>
          <input style={S.input} type="password" placeholder="••••••••" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
        </div>
        {error && <div style={{ color: "#EF4444", fontSize: 13, marginBottom: 16, padding: "10px 14px", background: "#FEF2F2", borderRadius: 8 }}>{error}</div>}
        <button style={{ ...S.btn("primary"), width: "100%" }} onClick={handle}>
          {tab === "login" ? "Sign In" : "Create Account"}
        </button>
        <p style={{ textAlign: "center", color: "#64748B", fontSize: 12, marginTop: 20 }}>
          {tab === "login" ? "Demo: register any account first" : "Your data is stored locally in this browser"}
        </p>
      </div>
    </div>
  );
}

// ─── Product Detail Modal ─────────────────────────────────────────────────────
function ProductDetail({ product, onClose, onAddToCart, inCart }) {
  const [qty, setQty] = useState(1);
  const [aiReview, setAiReview] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const discount = product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : null;

  const getAIReview = async () => {
    setLoadingAI(true);
    setAiReview("");
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `Write a concise, honest 3-sentence expert review of this product for a tech e-commerce site. Product: "${product.name}". Description: ${product.description}. Specs: ${product.specs.join(", ")}. Price: $${product.price}. Keep it practical and buyer-focused. No markdown.`
          }]
        })
      });
      const d = await res.json();
      setAiReview(d.content?.[0]?.text || "Review unavailable.");
    } catch {
      setAiReview("Could not load AI review at this time.");
    }
    setLoadingAI(false);
  };

  return (
    <div style={S.modal} onClick={onClose}>
      <div style={{ ...S.modalBox, maxWidth: 600 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24 }}>
          <span style={S.badge("gray")}>{product.category}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#64748B" }}>✕</button>
        </div>
        <div style={{ fontSize: 80, textAlign: "center", marginBottom: 20, background: "#F8FAFC", borderRadius: 16, padding: 24 }}>{product.image}</div>
        <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 28, margin: "0 0 8px" }}>{product.name}</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <Stars rating={product.rating} />
          <span style={{ fontSize: 13, color: "#64748B" }}>{product.rating} ({product.reviews.toLocaleString()} reviews)</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 16 }}>
          <span style={{ fontSize: 30, fontWeight: 700, color: "#0F172A" }}>{formatPrice(product.price)}</span>
          {product.originalPrice && <>
            <span style={{ fontSize: 16, color: "#94A3B8", textDecoration: "line-through" }}>{formatPrice(product.originalPrice)}</span>
            <span style={S.badge("amber")}>Save {discount}%</span>
          </>}
        </div>
        <p style={{ color: "#475569", lineHeight: 1.7, marginBottom: 16, fontSize: 15 }}>{product.description}</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
          {product.specs.map(s => <span key={s} style={S.tag}>✓ {s}</span>)}
        </div>
        <div style={{ background: "#F8FAFC", borderRadius: 12, padding: 16, marginBottom: 20, fontSize: 13, color: "#475569" }}>
          <strong style={{ color: product.stock < 10 ? "#EF4444" : "#059669" }}>
            {product.stock < 10 ? `⚠ Only ${product.stock} left` : `✓ ${product.stock} in stock`}
          </strong>
        </div>

        {/* AI Review Section */}
        <div style={{ background: "linear-gradient(135deg, #FEF3C7, #FFF7ED)", borderRadius: 12, padding: 16, marginBottom: 20, border: "1px solid #FDE68A" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#92400E" }}>✦ AI Expert Analysis</span>
            <button onClick={getAIReview} disabled={loadingAI} style={{ ...S.btn("outline", "sm"), fontSize: 12, borderColor: "#FDE68A" }}>
              {loadingAI ? "Analyzing…" : aiReview ? "Refresh" : "Generate"}
            </button>
          </div>
          {aiReview ? <p style={{ fontSize: 13, color: "#78350F", margin: 0, lineHeight: 1.65 }}>{aiReview}</p>
            : <p style={{ fontSize: 12, color: "#A78BFA", margin: 0 }}>Click Generate for an AI-powered expert review of this product.</p>}
        </div>

        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#F1F5F9", borderRadius: 8, padding: "4px 8px" }}>
            <button onClick={() => setQty(q => Math.max(1, q - 1))} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", padding: "0 4px" }}>−</button>
            <span style={{ minWidth: 24, textAlign: "center", fontWeight: 600 }}>{qty}</span>
            <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} style={{ background: "none", border: "none", fontSize: 18, cursor: "pointer", padding: "0 4px" }}>+</button>
          </div>
          <button style={{ ...S.btn(inCart ? "outline" : "primary"), flex: 1 }} onClick={() => { onAddToCart(product, qty); onClose(); }}>
            {inCart ? "✓ Update Cart" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Cart Drawer ──────────────────────────────────────────────────────────────
function CartDrawer({ cart, onClose, onUpdate, onCheckout, user }) {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <>
      <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 199 }} onClick={onClose} />
      <div style={S.drawer}>
        <div style={S.drawerHeader}>
          <h3 style={{ margin: 0, fontFamily: "'Playfair Display', Georgia, serif" }}>Your Cart ({count})</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "#64748B" }}>✕</button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "16px 24px" }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 0", color: "#94A3B8" }}>
              <div style={{ fontSize: 48, marginBottom: 16 }}>🛒</div>
              <p style={{ fontWeight: 600 }}>Your cart is empty</p>
              <p style={{ fontSize: 13 }}>Add some products to get started</p>
            </div>
          ) : cart.map(item => (
            <div key={item.id} style={{ display: "flex", gap: 14, padding: "16px 0", borderBottom: "1px solid #F1F5F9" }}>
              <div style={{ width: 56, height: 56, background: "#F8FAFC", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>{item.image}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: "0 0 4px", fontWeight: 600, fontSize: 14 }}>{item.name}</p>
                <p style={{ margin: "0 0 8px", color: "#F59E0B", fontWeight: 700 }}>{formatPrice(item.price)}</p>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#F1F5F9", borderRadius: 6, padding: "2px 6px" }}>
                    <button onClick={() => onUpdate(item.id, item.qty - 1)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, padding: "0 2px" }}>−</button>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{item.qty}</span>
                    <button onClick={() => onUpdate(item.id, item.qty + 1)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 14, padding: "0 2px" }}>+</button>
                  </div>
                  <button onClick={() => onUpdate(item.id, 0)} style={{ background: "none", border: "none", color: "#EF4444", cursor: "pointer", fontSize: 12 }}>Remove</button>
                </div>
              </div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{formatPrice(item.price * item.qty)}</div>
            </div>
          ))}
        </div>
        {cart.length > 0 && (
          <div style={{ padding: "20px 24px", borderTop: "1px solid #E2E8F0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14, color: "#64748B" }}>
              <span>Subtotal</span><span>{formatPrice(total)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 14, color: "#64748B" }}>
              <span>Shipping</span><span style={{ color: "#059669" }}>Free</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20, fontWeight: 700, fontSize: 18, paddingTop: 12, borderTop: "1px solid #E2E8F0" }}>
              <span>Total</span><span>{formatPrice(total)}</span>
            </div>
            <button style={{ ...S.btn("primary"), width: "100%", padding: "14px", fontSize: 15 }}
              onClick={() => { if (!user) alert("Please sign in to checkout."); else onCheckout(); }}>
              {user ? "Proceed to Checkout →" : "Sign In to Checkout"}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

// ─── Checkout Modal ───────────────────────────────────────────────────────────
function CheckoutModal({ cart, user, onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [addr, setAddr] = useState({ line1: "", city: "", zip: "", country: "US" });
  const [card, setCard] = useState({ number: "", exp: "", cvv: "", name: "" });
  const [processing, setProcessing] = useState(false);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const placeOrder = async () => {
    setProcessing(true);
    await new Promise(r => setTimeout(r, 1800));
    const order = {
      id: `ORD-${Date.now().toString(36).toUpperCase()}`,
      userId: user.id,
      items: cart,
      total,
      address: addr,
      status: "Processing",
      date: new Date().toISOString(),
    };
    DB.orders.push(order);
    saveDB();
    setProcessing(false);
    onSuccess(order);
  };

  return (
    <div style={S.modal} onClick={onClose}>
      <div style={{ ...S.modalBox, maxWidth: 520 }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", gap: 8, marginBottom: 28 }}>
          {["Shipping", "Payment", "Review"].map((s, i) => (
            <div key={s} style={{ flex: 1, textAlign: "center" }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: step > i + 1 ? "#059669" : step === i + 1 ? "#F59E0B" : "#E2E8F0", color: step >= i + 1 ? "#0F172A" : "#94A3B8", fontWeight: 700, fontSize: 13, margin: "0 auto 4px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {step > i + 1 ? "✓" : i + 1}
              </div>
              <div style={{ fontSize: 11, fontWeight: 600, color: step === i + 1 ? "#0F172A" : "#94A3B8" }}>{s}</div>
            </div>
          ))}
        </div>

        {step === 1 && <>
          <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", marginTop: 0 }}>Shipping Address</h3>
          {[["Street Address", "line1", "123 Main St"], ["City", "city", "San Francisco"], ["ZIP Code", "zip", "94102"], ["Country", "country", "US"]].map(([label, key, ph]) => (
            <div key={key} style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>{label}</label>
              <input style={S.input} placeholder={ph} value={addr[key]} onChange={e => setAddr({ ...addr, [key]: e.target.value })} />
            </div>
          ))}
          <button style={{ ...S.btn("primary"), width: "100%", marginTop: 8 }} onClick={() => setStep(2)}>Continue to Payment →</button>
        </>}

        {step === 2 && <>
          <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", marginTop: 0 }}>Payment Details</h3>
          <div style={{ background: "#F8FAFC", borderRadius: 10, padding: 14, marginBottom: 16, fontSize: 12, color: "#64748B" }}>🔒 This is a demo — no real charges will be made.</div>
          {[["Cardholder Name", "name", "Jane Smith", "text"], ["Card Number", "number", "4242 4242 4242 4242", "text"], ["Expiry (MM/YY)", "exp", "12/27", "text"], ["CVV", "cvv", "•••", "password"]].map(([label, key, ph, type]) => (
            <div key={key} style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 13, fontWeight: 600, display: "block", marginBottom: 6 }}>{label}</label>
              <input style={S.input} type={type} placeholder={ph} value={card[key]} onChange={e => setCard({ ...card, [key]: e.target.value })} />
            </div>
          ))}
          <div style={{ display: "flex", gap: 10 }}>
            <button style={{ ...S.btn("outline"), flex: 1 }} onClick={() => setStep(1)}>← Back</button>
            <button style={{ ...S.btn("primary"), flex: 2 }} onClick={() => setStep(3)}>Review Order →</button>
          </div>
        </>}

        {step === 3 && <>
          <h3 style={{ fontFamily: "'Playfair Display', Georgia, serif", marginTop: 0 }}>Order Review</h3>
          <div style={{ background: "#F8FAFC", borderRadius: 12, padding: 16, marginBottom: 20 }}>
            {cart.map(item => (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", fontSize: 14 }}>
                <span>{item.image} {item.name} × {item.qty}</span>
                <strong>{formatPrice(item.price * item.qty)}</strong>
              </div>
            ))}
            <div style={{ borderTop: "1px solid #E2E8F0", marginTop: 12, paddingTop: 12, display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 16 }}>
              <span>Total</span><span style={{ color: "#F59E0B" }}>{formatPrice(total)}</span>
            </div>
          </div>
          <div style={{ fontSize: 13, color: "#64748B", marginBottom: 20 }}>
            <div>📦 Ship to: {addr.line1}, {addr.city} {addr.zip}</div>
            <div>💳 Card ending in: {card.number.slice(-4) || "••••"}</div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button style={{ ...S.btn("outline"), flex: 1 }} onClick={() => setStep(2)}>← Back</button>
            <button style={{ ...S.btn("primary"), flex: 2, opacity: processing ? 0.7 : 1 }} onClick={placeOrder} disabled={processing}>
              {processing ? "Processing…" : "Place Order ✓"}
            </button>
          </div>
        </>}
      </div>
    </div>
  );
}

// ─── Orders Page ──────────────────────────────────────────────────────────────
function OrdersPage({ user }) {
  const orders = DB.orders.filter(o => o.userId === user.id).reverse();
  const statusColor = { Processing: "#F59E0B", Shipped: "#3B82F6", Delivered: "#059669" };

  return (
    <div style={S.container}>
      <h2 style={{ fontFamily: "'Playfair Display', Georgia, serif", fontSize: 32, margin: "40px 0 24px" }}>My Orders</h2>
      {orders.length === 0 ? (
        <div style={{ textAlign: "center", padding: "80px 0", color: "#94A3B8" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>📦</div>
          <p style={{ fontWeight: 600, fontSize: 18 }}>No orders yet</p>
          <p>Your order history will appear here once you make a purchase.</p>
        </div>
      ) : orders.map(order => (
        <div key={order.id} style={{ background: "#fff", borderRadius: 16, border: "1px solid #E2E8F0", padding: 24, marginBottom: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <p style={{ margin: "0 0 4px", fontWeight: 700, fontSize: 16 }}>{order.id}</p>
              <p style={{ margin: 0, fontSize: 13, color: "#64748B" }}>{new Date(order.date).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
            </div>
            <div style={{ textAlign: "right" }}>
              <span style={{ display: "inline-block", padding: "4px 12px", borderRadius: 20, fontSize: 12, fontWeight: 700, background: statusColor[order.status] + "22", color: statusColor[order.status] }}>{order.status}</span>
              <p style={{ margin: "6px 0 0", fontWeight: 700, fontSize: 18 }}>{formatPrice(order.total)}</p>
            </div>
          </div>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            {order.items.map(item => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", gap: 8, background: "#F8FAFC", borderRadius: 8, padding: "8px 12px" }}>
                <span style={{ fontSize: 20 }}>{item.image}</span>
                <span style={{ fontSize: 13 }}>{item.name} <strong>×{item.qty}</strong></span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("shop");
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [showAuth, setShowAuth] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  const addToCart = useCallback((product, qty = 1) => {
    setCart(prev => {
      const exists = prev.find(i => i.id === product.id);
      if (exists) return prev.map(i => i.id === product.id ? { ...i, qty: Math.min(product.stock, i.qty + qty) } : i);
      return [...prev, { ...product, qty }];
    });
  }, []);

  const updateCart = useCallback((id, qty) => {
    setCart(prev => qty <= 0 ? prev.filter(i => i.id !== id) : prev.map(i => i.id === id ? { ...i, qty } : i));
  }, []);

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  let products = DB.products
    .filter(p => category === "All" || p.category === category)
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase()));

  if (sort === "price-asc") products.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") products.sort((a, b) => b.price - a.price);
  else if (sort === "rating") products.sort((a, b) => b.rating - a.rating);

  return (
    <div style={S.app}>
      {/* Nav */}
      <nav style={S.nav}>
        <div style={S.navLogo} onClick={() => setPage("shop")}>✦ Aether</div>
        <div style={{ flex: 1, maxWidth: 360, margin: "0 32px" }}>
          <input
            style={{ ...S.input, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.12)", color: "#fff", "::placeholder": { color: "#64748B" } }}
            placeholder="Search products…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage("shop"); }}
          />
        </div>
        <div style={S.navRight}>
          {user ? (
            <>
              <button onClick={() => setPage("orders")} style={S.btn("ghost", "sm")}>Orders</button>
              <button onClick={() => { setUser(null); setPage("shop"); }} style={S.btn("ghost", "sm")}>Sign Out</button>
              <span style={{ color: "#94A3B8", fontSize: 13 }}>Hi, {user.name.split(" ")[0]}</span>
            </>
          ) : (
            <button onClick={() => setShowAuth(true)} style={S.btn("ghost", "sm")}>Sign In</button>
          )}
          <button onClick={() => setShowCart(true)} style={{ ...S.btn("primary", "sm"), position: "relative" }}>
            🛒 Cart {cartCount > 0 && <span style={{ background: "#EF4444", color: "#fff", borderRadius: "50%", width: 18, height: 18, fontSize: 11, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center", marginLeft: 6 }}>{cartCount}</span>}
          </button>
        </div>
      </nav>

      {/* Shop Page */}
      {page === "shop" && <>
        {!search && <div style={S.hero}>
          <h1 style={S.heroTitle}>Technology, refined.</h1>
          <p style={S.heroSub}>Curated tech for those who care about the details. Premium products, expert curation.</p>
          <button style={S.btn("primary")} onClick={() => document.getElementById("products")?.scrollIntoView({ behavior: "smooth" })}>
            Shop Now →
          </button>
        </div>}

        <div style={S.container} id="products">
          <div style={{ display: "flex", gap: 12, alignItems: "center", padding: "24px 0 8px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", flex: 1 }}>
              {CATEGORIES.map(c => (
                <button key={c} onClick={() => setCategory(c)}
                  style={{ ...S.btn(category === c ? "dark" : "outline", "sm"), borderRadius: 20 }}>
                  {c}
                </button>
              ))}
            </div>
            <select value={sort} onChange={e => setSort(e.target.value)} style={{ ...S.input, width: "auto", padding: "8px 14px" }}>
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>

          <p style={{ color: "#64748B", fontSize: 13, margin: "0 0 -8px" }}>{products.length} product{products.length !== 1 ? "s" : ""}</p>

          <div style={S.grid}>
            {products.map(p => {
              const inCart = cart.some(i => i.id === p.id);
              const discount = p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : null;
              return (
                <div key={p.id} style={S.card}
                  onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.12)"; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
                  onClick={() => setSelectedProduct(p)}>
                  <div style={S.cardImg}>{p.image}</div>
                  <div style={S.cardBody}>
                    <span style={S.badge("gray")}>{p.category}</span>
                    {discount && <span style={{ ...S.badge("amber"), marginLeft: 6 }}>−{discount}%</span>}
                    <h3 style={{ margin: "8px 0 4px", fontFamily: "'Playfair Display', Georgia, serif", fontSize: 17, lineHeight: 1.3 }}>{p.name}</h3>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 12 }}>
                      <Stars rating={p.rating} />
                      <span style={{ fontSize: 12, color: "#94A3B8" }}>({p.reviews.toLocaleString()})</span>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <span style={{ fontWeight: 700, fontSize: 20 }}>{formatPrice(p.price)}</span>
                        {p.originalPrice && <span style={{ fontSize: 13, color: "#94A3B8", textDecoration: "line-through", marginLeft: 6 }}>{formatPrice(p.originalPrice)}</span>}
                      </div>
                      <button
                        onClick={e => { e.stopPropagation(); addToCart(p); }}
                        style={{ ...S.btn(inCart ? "outline" : "primary", "sm") }}>
                        {inCart ? "✓ Added" : "+ Cart"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {products.length === 0 && (
            <div style={{ textAlign: "center", padding: "80px 0", color: "#94A3B8" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
              <p style={{ fontWeight: 600 }}>No products found</p>
              <p style={{ fontSize: 14 }}>Try a different search or category.</p>
            </div>
          )}
        </div>
      </>}

      {/* Orders Page */}
      {page === "orders" && user && <OrdersPage user={user} />}

      {/* Modals */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={u => { setUser(u); setShowAuth(false); }} />}
      {showCart && <CartDrawer cart={cart} onClose={() => setShowCart(false)} onUpdate={updateCart}
        onCheckout={() => { setShowCart(false); setShowCheckout(true); }} user={user} />}
      {showCheckout && <CheckoutModal cart={cart} user={user} onClose={() => setShowCheckout(false)}
        onSuccess={order => { setCart([]); setShowCheckout(false); setOrderSuccess(order); }} />}
      {selectedProduct && <ProductDetail product={selectedProduct} onClose={() => setSelectedProduct(null)}
        onAddToCart={addToCart} inCart={cart.some(i => i.id === selectedProduct.id)} />}

      {/* Order Success Toast */}
      {orderSuccess && (
        <div style={{ position: "fixed", bottom: 32, left: "50%", transform: "translateX(-50%)", background: "#0F172A", color: "#fff", borderRadius: 16, padding: "20px 32px", zIndex: 300, textAlign: "center", boxShadow: "0 8px 40px rgba(0,0,0,0.3)", minWidth: 320 }}>
          <div style={{ fontSize: 36, marginBottom: 8 }}>🎉</div>
          <p style={{ fontWeight: 700, fontSize: 18, margin: "0 0 4px" }}>Order Placed!</p>
          <p style={{ color: "#94A3B8", margin: "0 0 16px", fontSize: 14 }}>Order {orderSuccess.id} is being processed.</p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button style={S.btn("primary", "sm")} onClick={() => { setOrderSuccess(null); setPage("orders"); }}>View Orders</button>
            <button style={S.btn("ghost", "sm")} onClick={() => setOrderSuccess(null)}>Continue Shopping</button>
          </div>
        </div>
      )}
    </div>
  );
}
