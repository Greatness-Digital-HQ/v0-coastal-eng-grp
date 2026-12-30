// CEG — Contact page (/contact)
//
// Modeled on ballardmc.com/contact_us (#168, #190): a heading, the two
// locations with a phone number each, the service-area map, and one short form.

const { useState: useB, useEffect: useBE } = React;

const CNT_ICONS = {
  pin: "M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21zm0-9a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
  phone: "M5 4h3l1.5 4-2 1.2a11 11 0 005.3 5.3l1.2-2 4 1.5v3a2 2 0 01-2 2A15 15 0 013 6a2 2 0 012-2z",
};

function CntIcon({ d }) {
  return (
    <span className="cnt-icon" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} />
      </svg>
    </span>
  );
}

function ContactDirectory({ data }) {
  const c = data.CONTACT;
  return (
    <section className="cnt-directory">
      <div className="ceg-container cnt-directory-grid">
        <div className="cnt-blocks">
          {c.locations.map((loc) => (
            <div key={loc.name} className="cnt-block">
              <CntIcon d={CNT_ICONS.pin} />
              <div>
                <h2 className="cnt-block-h">{loc.name}</h2>
                <p className="cnt-block-v">
                  {loc.line1}<br />{loc.line2}<br />
                  <a href={`tel:${loc.phone || c.phone}`}>{loc.phone || c.phone}</a>
                </p>
              </div>
            </div>
          ))}
          <div className="cnt-block">
            <CntIcon d={CNT_ICONS.phone} />
            <div>
              <h2 className="cnt-block-h">{c.emergency247}</h2>
              <p className="cnt-block-v">
                <a href={`tel:${c.phone}`}>{c.phone}</a><br />
                <a href={`mailto:${c.email}`}>{c.email}</a>
              </p>
            </div>
          </div>
        </div>
        <img className="cnt-map" src="/assets/service-area-map.svg" alt="Map of Coastal's East Coast service area, with corporate headquarters in Greenwood Lake, NY and the Northern Florida Facility in Jacksonville" />
      </div>
    </section>
  );
}

// ─── Form ─────────────────────────────────────────────────────────────────────
// Saved to the dashboard's inquiries inbox and emailed to the team
// (app/api/inquiry/route.ts).
function ContactForm({ data }) {
  const [form, setForm] = useB({ name: "", email: "", phone: "", description: "", website: "" });
  const [startedAt] = useB(() => Date.now());
  const [sending, setSending] = useB(false);
  const [sent, setSent] = useB("");
  const [error, setError] = useB("");
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  function submit(e) {
    e.preventDefault();
    setSending(true);
    setError("");
    window.submitInquiry({ source: "contact_page", ...form, startedAt }).then((result) => {
      setSending(false);
      if (result.ok) setSent(result.ref);
      else setError(result.error);
    });
  }

  if (sent) {
    return (
      <div className="cnt-sent" role="status">
        <h2 className="cnt-form-h2">Thank you. Your message has been received.</h2>
        <p>A Coastal team member will follow up with you. Your reference number is {sent}. For urgent response, call <a href={`tel:${data.CONTACT.phone}`}>{data.CONTACT.phone}</a>.</p>
      </div>
    );
  }
  return (
    <form className="cnt-form" onSubmit={submit}>
      <h2 className="cnt-form-h2">Send Us a Message</h2>
      <div className="cnt-form-row">
        <label>Name<input name="name" autoComplete="name" required maxLength={120} {...bind("name")} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={200} {...bind("email")} /></label>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" maxLength={40} {...bind("phone")} /></label>
      </div>
      <label>Comment<textarea name="comment" rows={6} required maxLength={5000} {...bind("description")} /></label>
      {/* Spam trap: hidden from people, filled in by bots. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" {...bind("website")}
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
      {error && <p className="bid-error" role="alert">{error}</p>}
      <button className="ceg-btn ceg-btn-primary" type="submit" disabled={sending}>{sending ? "Sending…" : "Send Message"}</button>
    </form>
  );
}

// ─── App root ─────────────────────────────────────────────────────────────────
function ContactApp() {
  const data = window.CEG_DATA;
  const theme = window.CEG_THEMES.drydock;
  const [mobileOpen, setMobileOpen] = useB(false);

  useBE(() => {
    document.body.dataset.concept = "drydock";
    document.body.dataset.page = "contact";
  }, []);

  return (
    <div className="ceg-app concept-drydock page-bid-request" style={window.applyThemeVars(theme)}>
      <window.UtilityBar theme={theme} data={data} />
      <window.Nav theme={theme} data={data} conceptKey="drydock" onMobileOpen={() => setMobileOpen(true)} />
      <main>
        <section className="prj-archive-hero cnt-hero">
          <div className="ceg-container">
            <div className="prj-archive-hero-inner">
              <h1 className="prj-archive-h1 cnt-h1">Contact Us</h1>
              <p className="prj-archive-lede">Call, email, or send a message and the right member of our team will get back to you.</p>
            </div>
          </div>
        </section>
        <ContactDirectory data={data} />
        <section className="cnt-form-section" id="inquiry">
          <div className="ceg-container"><ContactForm data={data} /></div>
        </section>
      </main>
      <window.Footer theme={theme} data={data} />
      <window.MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} data={data} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<ContactApp />);
