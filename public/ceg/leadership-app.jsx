// CEG Leadership Page
//
// Split out of the About page per Kevin's round 1 review (#10, #18): the
// flyout's Leadership link used to land on /about#leadership, which read as
// the same page as About.
//
// ⚠ PROVENANCE NOTE — only verified leadership is published. The prototype's
// placeholder executives (and their headshots in public/assets/leadership-*)
// were never supplied by Coastal and must not be used. Add further cards only
// once Coastal provides verified names, titles, credentials, and headshots.
// Chad, Joseph, and Michelle: bios supplied by Coastal in review note #187.

const { useState: useLS, useEffect: useLE } = React;

const LEADERSHIP_DATA = {
  headline: "Leadership",
  intro: "Coastal's leadership team combines engineering, construction, diving, dredging, project controls, and business operations. Each leader is presented with a clear area of responsibility, not only a title.",
  leaders: [
    {
      name: "Kevin Reinhard, P.E.",
      title: "Founder & Chief Executive Officer",
      image: null,
      bio: "Kevin leads Coastal's strategic growth, technical direction, and major client relationships. He holds a bachelor's degree in civil engineering and a master's degree in construction engineering and is licensed as a Professional Engineer in multiple states. His experience spans underwater inspection, marine construction, dredging, engineering, and federal contracting.",
      responsibility: "Corporate strategy, acquisitions, technical oversight, key clients, and executive leadership.",
    },
    {
      name: "Chad Kasin",
      title: "Chief Operating Officer",
      image: null,
      bio: "Chad drives Coastal's corporate operations, strategic growth, business development, and organizational expansion. Having built his career within the commercial diving and marine contracting industries, he brings an uncommon combination of firsthand operational experience, executive leadership, and business acumen. His expertise spans commercial diving, marine construction, marine salvage, and complex operational management. Chad leverages this foundation to expand market presence, develop strategic partnerships, build scalable business operations, and position Coastal for sustainable, long-term growth. He champions a culture of accountability, innovation, and operational excellence across the organization.",
      responsibility: "Corporate operations, strategic planning, business development, market expansion, organizational development, and business performance.",
    },
    {
      name: "Joseph Volino",
      title: "Vice President",
      image: null,
      bio: "Joe leads Coastal's operational divisions, directing the planning and execution of complex commercial diving, marine construction, dredging, and waterfront infrastructure projects. With a career deeply rooted in commercial diving and marine contracting, Joe brings extensive firsthand industry experience and seasoned operational judgment to every level of project execution. His ability to bridge the demands of field operations with sound business practices translates complex project requirements into safe, efficient, and commercially successful solutions. Joe drives operational readiness, resource optimization, project profitability, and continuous improvement while maintaining Coastal's commitment to exceptional workmanship and client satisfaction.",
      responsibility: "Operational leadership, project execution, resource management, operational safety, quality assurance, and project profitability.",
    },
    {
      name: "Michelle Evans",
      title: "Corporate Services Manager",
      image: null,
      bio: "Michelle leads Coastal's corporate services division, providing the organizational and business infrastructure essential to a dynamic and expanding enterprise. Her leadership brings together financial administration, human resources, proposal management, corporate compliance, and business systems to strengthen organizational performance and support strategic growth.\n\nWith a keen understanding of the relationship between effective business practices and operational success, Michelle is instrumental in developing scalable internal processes, strengthening corporate governance, and fostering a culture of accountability and professionalism. Working closely with executive and operational leadership, she ensures Coastal's business infrastructure evolves alongside its expanding market presence, workforce, and operational capabilities.",
      responsibility: "Corporate services leadership, financial administration, human capital management, corporate governance, business process optimization, proposal management, and organizational development.",
    },
  ],
};
// Profiles published in the dashboard replace the built-in card (see data.jsx).
if (window.CEG_DB) LEADERSHIP_DATA.leaders = window.CEG_DB.leaders;

function LeadershipHero() {
  return (
    <section className="ceg-about-hero">
      <div className="ceg-container">
        <div className="ceg-about-hero-inner">
          <h1 className="ceg-h1 serif"><span className="ceg-title-reveal">{LEADERSHIP_DATA.headline}</span></h1>
          <p className="ceg-about-hero-lede">{LEADERSHIP_DATA.intro}</p>
        </div>
      </div>
      <div className="ceg-about-hero-accent" aria-hidden="true" />
    </section>
  );
}

function LeadershipGrid() {
  return (
    <section id="leadership" className="ceg-section ceg-about-leadership">
      <div className="ceg-container">
        <div className="ceg-leadership-grid">
          {LEADERSHIP_DATA.leaders.map((leader, i) => (
            <div key={i} className="ceg-leader-card">
              {leader.image && (
                <div className="ceg-leader-photo">
                  <img src={leader.image} alt={leader.name} loading="lazy" />
                </div>
              )}
              <div className="ceg-leader-info">
                <h2 className="ceg-leader-name">{leader.name}</h2>
                <span className="ceg-leader-title">{leader.title}</span>
                {leader.bio.split(/\n\s*\n/).map((p, j) => (<p key={j} className="ceg-leader-bio">{p}</p>))}
                {leader.responsibility && (
                  <p className="ceg-leader-resp">
                    <strong>Responsibility:</strong> {leader.responsibility}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function LeadershipApp() {
  const theme = window.CEG_THEMES.drydock;
  const data = window.CEG_DATA;
  const [mobileOpen, setMobileOpen] = useLS(false);

  useLE(() => {
    document.body.dataset.concept = "drydock";
    document.body.dataset.page = "leadership";
  }, []);

  return (
    <div className="ceg-app concept-drydock page-about page-leadership" style={window.applyThemeVars(theme)}>
      <window.UtilityBar theme={theme} data={data} />
      <window.Nav theme={theme} data={data} conceptKey="drydock" onMobileOpen={() => setMobileOpen(true)} />
      <main>
        <LeadershipHero />
        <LeadershipGrid />
      </main>
      <window.Footer theme={theme} data={data} />
      <window.MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} data={data} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<LeadershipApp />);
