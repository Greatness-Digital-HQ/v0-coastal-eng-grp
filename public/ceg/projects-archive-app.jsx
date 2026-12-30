// CEG — Projects / Featured Work archive

const { useState: usePA } = React;

// Read the initial service from the URL hash (#service=diving), so the service
// pages can link straight to their own projects. Unknown values show everything.
function initialService(data) {
  const m = /[#&]service=([^&]+)/.exec(window.location.hash || "");
  const want = m ? decodeURIComponent(m[1]) : "All";
  return data.PROJECTS.some((p) => (p.services || []).includes(want)) ? want : "All";
}

// ─── Archive page ─────────────────────────────────────────────────────────────
// One service dropdown and a carousel, per the Dec 23, 2026 call: the market
// filter and the long grid are gone, and market stays as a tag on each card.
function ProjectsArchive() {
  const data = window.CEG_DATA;
  const [service, setService] = usePA(() => initialService(data));
  const countFor = (key) => data.PROJECTS.filter((p) => key === "All" || (p.services || []).includes(key)).length;
  const filtered = data.PROJECTS.filter((p) => service === "All" || (p.services || []).includes(service));

  return (
    <>
      <section className="prj-archive-hero has-map">
        <div className="ceg-container">
          <div className="prj-archive-hero-inner">
            <div className="ceg-eyebrow fed-eyebrow">
              <span className="ceg-eyebrow-mark" />
              <span>Projects</span>
            </div>
            <h1 className="prj-archive-h1"><span className="ceg-title-reveal">Our Work Above and Below the Waterline</span></h1>
            <p className="prj-archive-lede">
              Explore Coastal Engineering Group’s work across marine construction, marine engineering, dredging, underwater inspections, and commercial diving. From bridges and dams to ports and waterfront facilities, these projects demonstrate how we bring technical expertise, practical field solutions, and a commitment to safety to challenging infrastructure assignments.
            </p>
          </div>
          <img className="prj-hero-map" src="/assets/service-area-map-dark.svg" alt="Map of Coastal's East Coast service area, with corporate headquarters in Greenwood Lake, NY and the Northern Florida Facility in Jacksonville" />
        </div>
      </section>

      <div className="prj-archive-body">
        <div className="ceg-container">
          <h2 className="ceg-sr-only">Projects</h2>
          <div className="prj-service-filter">
            <label htmlFor="prj-service">Filter by service</label>
            <select id="prj-service" value={service} onChange={(e) => setService(e.target.value)}>
              {[{ key: "All", name: "All Services" }, ...data.DIVISIONS].map((d) => (
                <option key={d.key} value={d.key} disabled={countFor(d.key) === 0}>{d.name} ({countFor(d.key)})</option>
              ))}
            </select>
          </div>
          {filtered.length
            ? <window.ProjectCarousel projects={filtered} label="Projects" />
            : <p className="prj-empty">Projects are being added. Please check back soon.</p>}
        </div>
      </div>
    </>
  );
}

// ─── App root ─────────────────────────────────────────────────────────────────
function ProjectsArchiveApp() {
  const data = window.CEG_DATA;
  const theme = window.CEG_THEMES.drydock;
  const [mobileOpen, setMobileOpen] = usePA(false);

  React.useEffect(() => {
    document.body.dataset.concept = "drydock";
    document.body.dataset.page = "projects-archive";
  }, []);

  return (
    <div className="ceg-app concept-drydock page-projects-archive" style={window.applyThemeVars(theme)}>
      <window.UtilityBar theme={theme} data={data} />
      <window.Nav theme={theme} data={data} conceptKey="drydock" onMobileOpen={() => setMobileOpen(true)} />
      <main>
        <ProjectsArchive />
      </main>
      <window.Footer theme={theme} data={data} />
      <window.MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} data={data} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<ProjectsArchiveApp />);
