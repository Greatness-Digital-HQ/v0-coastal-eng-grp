// CEG: Thank-you page (/contact/thank-you)
//
// Where both forms land once a message is saved (finishInquiry in
// components.jsx). It greets the person by name and shows what they sent, read
// from this tab's session storage. Opened any other way, it shows a general
// thank-you.

const { useState: useTY, useEffect: useTYE } = React;

function readInquiry() {
  try {
    const q = JSON.parse(sessionStorage.getItem("ceg_inquiry"));
    return q && typeof q.name === "string" && q.name.trim() ? q : null;
  } catch { return null; }
}

function ThankYouApp() {
  const data = window.CEG_DATA;
  const theme = window.CEG_THEMES.drydock;
  const [mobileOpen, setMobileOpen] = useTY(false);
  const [sent] = useTY(readInquiry);

  useTYE(() => {
    document.body.dataset.concept = "drydock";
    document.body.dataset.page = "contact";
  }, []);

  const first = sent ? sent.name.trim().split(/\s+/)[0] : "";
  const rows = sent ? [
    ["Name", sent.name], ["Company", sent.org], ["Email", sent.email], ["Phone", sent.phone],
    ["Market", sent.market], ["Message", sent.description], ["Reference", sent.ref],
  ].filter(([, v]) => v) : [];

  return (
    <div className="ceg-app concept-drydock page-thank-you" style={window.applyThemeVars(theme)}>
      <window.UtilityBar theme={theme} data={data} />
      <window.Nav theme={theme} data={data} conceptKey="drydock" onMobileOpen={() => setMobileOpen(true)} />
      <main>
        <section className="prj-archive-hero ty-hero">
          <div className="ceg-container">
            <div className="prj-archive-hero-inner">
              <span className="ty-check" aria-hidden="true">
                <svg width="30" height="30" viewBox="0 0 28 28" fill="none"><path d="M6 14.5l5 5 11-12" stroke="currentColor" strokeWidth="2.6" strokeLinecap="square" /></svg>
              </span>
              <h1 className="prj-archive-h1 ty-h1"><span className="ceg-title-reveal">Thank you for contacting us{first && `, ${first}`}.</span></h1>
              <p className="prj-archive-lede">
                {sent ? "Your message is with our team. Someone from Coastal will follow up with you using the details below."
                  : "Someone from Coastal will follow up with you."}
              </p>
            </div>
          </div>
        </section>
        <section className="ty-body">
          <div className={`ceg-container ty-grid ${sent ? "" : "is-plain"}`}>
            {sent && (
              <div className="ty-card">
                <h2 className="ty-h2">What you sent us</h2>
                <dl className="ty-list">
                  {rows.map(([label, value]) => (
                    <div key={label} className={label === "Message" ? "ty-message" : undefined}><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                </dl>
              </div>
            )}
            <div className="ty-card ty-card--next">
              <h2 className="ty-h2">Need us sooner?</h2>
              <p>For urgent marine or underwater response, call us any time.</p>
              <a className="ty-phone" href={`tel:${data.CONTACT.phone}`}>{data.CONTACT.phone}</a>
              <nav className="ty-links" aria-label="Keep exploring">
                <a href="/projects/featured-work">See our projects</a>
                <a href="/services">Explore our services</a>
                <a href="/">Back to the homepage</a>
              </nav>
            </div>
          </div>
        </section>
      </main>
      <window.Footer theme={theme} data={data} />
      <window.MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} data={data} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<ThankYouApp />);
