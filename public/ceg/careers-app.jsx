// CEG — Careers (dedicated page)
//
// Review note #192: no "why work here", career paths, benefits, or client
// inquiry form. The page is the current open positions, each a dropdown that
// links straight to that job's own posting. Positions are managed in the
// dashboard (/admin/careers), so moving from Paylocity to UKG is a link change.

const { useState: useCA } = React;

function CareersHero({ data }) {
  const c = data.CAREERS;
  return (
    <section className="prj-archive-hero">
      <div className="ceg-container">
        <div className="prj-archive-hero-inner">
          <div className="ceg-eyebrow fed-eyebrow">
            <span className="ceg-eyebrow-mark" />
            <span>Careers</span>
          </div>
          <h1 className="prj-archive-h1">{c.pitch}</h1>
          <p className="prj-archive-lede">{c.lede}</p>
        </div>
      </div>
    </section>
  );
}

function CareersRoles({ data }) {
  const { openRoles, jobBoard } = data.CAREERS;
  return (
    <section id="open-roles" className="ceg-section careers-roles-section">
      <div className="ceg-container careers-roles-inner">
        <h2 className="ceg-h2">Current Open Positions</h2>
        {openRoles.length === 0 && <p className="careers-role-text">There are no open positions listed right now. Please check back soon.</p>}
        <div className="careers-jobs">
          {openRoles.map((r, i) => (
            <details key={r.url || i} className="careers-job">
              <summary>
                <span className="careers-job-title">{r.title}</span>
                <span className="careers-job-loc">{r.location}</span>
                <svg className="careers-job-chevron" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
              </summary>
              <div className="careers-job-body">
                <p className="careers-job-meta">{[r.division, r.location, r.type].filter(Boolean).join(" · ")}</p>
                {r.description && <p className="careers-role-text">{r.description}</p>}
                <a href={r.url || jobBoard} target="_blank" rel="noopener noreferrer" className="ceg-btn ceg-btn-primary">
                  View Job & Apply →
                </a>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── App root ─────────────────────────────────────────────────────────────────
function CareersApp() {
  const data = window.CEG_DATA;
  const theme = window.CEG_THEMES.drydock;
  const [mobileOpen, setMobileOpen] = useCA(false);

  React.useEffect(() => {
    document.body.dataset.concept = "drydock";
    document.body.dataset.page = "careers";
    document.title = "Careers — Coastal Engineering Group";
  }, []);

  return (
    <div className="ceg-app concept-drydock page-careers" style={window.applyThemeVars(theme)}>
      <window.UtilityBar theme={theme} data={data} />
      <window.Nav theme={theme} data={data} conceptKey="drydock" onMobileOpen={() => setMobileOpen(true)} />
      <main>
        <CareersHero data={data} />
        <CareersRoles data={data} />
      </main>
      <window.Footer theme={theme} data={data} />
      <window.MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} data={data} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<CareersApp />);
