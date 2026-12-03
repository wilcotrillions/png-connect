"use client";

import { FormEvent, useState } from "react";

export default function HomePage() {
  const [number, setNumber] = useState("+675");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function searchNumber(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const cleaned = number.replace(/[\s-]/g, "");
    if (!/^\+675\d{8}$/.test(cleaned)) {
      setMessage("Enter a complete PNG number in +675XXXXXXXX format.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`/api/numbers/search?number=${encodeURIComponent(cleaned)}`);
      const data = await response.json();
      setMessage(data.message ?? (data.available ? "This number is listed in our authorised inventory." : "No matching number was found in our public inventory."));
    } catch {
      setMessage("Search is temporarily unavailable. Please try again shortly.");
    } finally { setLoading(false); }
  }

  return <main>
    <div className="shell">
      <header className="nav">
        <a className="brand" href="#top"><span className="brand-mark">P</span><span>PNG CONNECT</span></a>
        <nav className="nav-links"><a href="#how-it-works">How it works</a><a href="#benefits">Benefits</a><a href="#compliance">Compliance</a></nav>
        <div className="nav-actions"><a className="btn btn-light" href="mailto:support@pngconnect.example">Contact</a><a className="btn btn-primary" href="mailto:support@pngconnect.example?subject=PNG%20CONNECT%20account%20enquiry">Get started ↗</a></div>
      </header>
      <section className="hero" id="top">
        <div>
          <div className="eyebrow"><span className="dot"/> Papua New Guinea business connectivity</div>
          <h1>Your business number.<br/><span>Connected for growth.</span></h1>
          <p className="lead">A straightforward way for eligible businesses to lease authorised Papua New Guinea (+675) business numbers for long-term use.</p>
          <div className="hero-actions"><a className="btn btn-primary" href="#number-search">Explore number availability ↗</a><a className="btn btn-light" href="#how-it-works">How leasing works</a></div>
          <div className="trust"><span>Authorised inventory only</span><span>Business-focused service</span><span>Transparent leasing</span></div>
        </div>
        <div className="search-card" id="number-search">
          <div className="search-head"><h2>Find a business number</h2><span className="pill">+675 PNG</span></div>
          <p>Search an exact number in the PNG CONNECT inventory. Search does not query carrier subscriber records or third-party numbers.</p>
          <form onSubmit={searchNumber}>
            <label className="search-label" htmlFor="number">Enter PNG number</label>
            <div className="search-row"><input id="number" value={number} onChange={e=>setNumber(e.target.value)} placeholder="+675XXXXXXXX" inputMode="tel"/><button className="btn btn-primary" disabled={loading}>{loading?"Searching…":"Search"}</button></div>
          </form>
          {message && <div className="search-result" role="status">{message}</div>}
          <p className="search-note">Availability is subject to verification, eligibility checks and confirmation of allocation rights.</p>
          <div className="mini-stats"><div className="mini-stat"><strong>+675</strong><small>PNG country code</small></div><div className="mini-stat"><strong>100%</strong><small>Inventory-led search</small></div><div className="mini-stat"><strong>Long-term</strong><small>Lease model</small></div></div>
        </div>
      </section>
      <section className="section" id="benefits">
        <div className="section-head"><h2>Business connectivity, made clearer</h2><p>Purpose-built workflows for businesses that need a reliable, properly authorised number leasing service.</p></div>
        <div className="features">
          <article className="feature"><div className="feature-icon">⌕</div><h3>Inventory-based search</h3><p>Search only numbers PNG CONNECT owns or is expressly authorised to lease under a documented agreement.</p></article>
          <article className="feature"><div className="feature-icon">▣</div><h3>Verified business onboarding</h3><p>Customer applications are subject to identity, business, eligibility and compliance review before activation.</p></article>
          <article className="feature"><div className="feature-icon">↻</div><h3>Managed long-term leases</h3><p>Keep track of lease status, renewals and approved services through a dedicated customer account.</p></article>
        </div>
      </section>
      <section className="section" id="how-it-works">
        <div className="section-head"><h2>A responsible path to activation</h2><p>Every number follows a controlled process. A search result is not a reservation or a guarantee of activation.</p></div>
        <div className="features">
          <article className="feature"><div className="feature-icon">01</div><h3>Search authorised stock</h3><p>Find an exact number in the operator's verified and available inventory.</p></article>
          <article className="feature"><div className="feature-icon">02</div><h3>Apply and verify</h3><p>Submit business details, accept the lease terms and complete required checks.</p></article>
          <article className="feature"><div className="feature-icon">03</div><h3>Confirm and activate</h3><p>Activation follows confirmed payment and written provider provisioning confirmation.</p></article>
        </div>
      </section>
      <div className="notice" id="compliance"><strong>Important service notice:</strong> PNG CONNECT offers leases, not transfers of legal ownership. Number activation, voice and messaging services depend on applicable authorisations, provider contracts, customer verification and local regulatory requirements. OTP interception, banking authentication, account recovery and access to another person's messages are prohibited.</div>
      <footer className="footer"><span>© {new Date().getFullYear()} PNG CONNECT. All rights reserved.</span><span>Authorised business-number leasing · Papua New Guinea</span></footer>
    </div>
  </main>;
}
