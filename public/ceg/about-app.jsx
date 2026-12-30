// CEG About Page
//
// Kevin's round 1 review cut this page to a single "Our Story" section: the
// eyebrow, the At a Glance, Who We Are, Veteran-Owned, and closing CTA
// sections were removed, and Leadership moved to its own page
// (public/ceg/leadership-app.jsx, /leadership).

const { useState: useS, useEffect: useE } = React;

// ─── About Page Data ─────────────────────────────────────────────────────────
const ABOUT_DATA = {
  hero: {
    headline: "OUR STORY",
    lede: [
      "Coastal Engineering Group was built on a straightforward principle: engineering knowledge and hands-on construction experience belong together. Understanding how a structure is built, and the conditions crews face in the field, helps us develop practical solutions to challenging marine infrastructure problems.",
      "As Coastal has grown, we have expanded our capabilities across marine construction, marine engineering, dredging, underwater inspections, and commercial diving. We serve federal, state, and local government agencies, waterfront asset owners, and prime contractors, with the ability to mobilize for projects throughout the United States. Our teams help clients inspect, repair, build, and maintain critical infrastructure.",
      "Our veteran-owned roots shape how we work: prepare thoroughly, communicate directly, and take responsibility for the outcome. Safety is a core value that guides how we plan, make decisions, and execute every project, with the goal of sending every team member home safely each day. Whether assessing a submerged structure or executing a complex waterfront repair, we bring practical thinking, technical discipline, and a commitment to the people who depend on our work.",
    ],
  },
};

// ─── About Hero ──────────────────────────────────────────────────────────────
function AboutHero() {
  return (
    <section className="ceg-about-hero">
      <div className="ceg-container">
        <div className="ceg-about-hero-inner">
          <h1 className="ceg-h1 serif"><span className="ceg-title-reveal">{ABOUT_DATA.hero.headline}</span></h1>
          {ABOUT_DATA.hero.lede.map((p, i) => (
            <p key={i} className="ceg-about-hero-lede">{p}</p>
          ))}
        </div>
      </div>
      {/* The footer's diver drawing, as solid white line art (Zeth, Dec 28). */}
      <img className="ceg-about-hero-diver" src="/assets/diver-line-white.webp" alt="" aria-hidden="true" />
    </section>
  );
}

// ─── The Coastal Standard ─────────────────────────────────────────────────────
// Mission, Vision, and Core Values, verbatim from review note #186.
const COASTAL_STANDARD = {
  statements: [
    { h: "Mission", p: "To build, protect, and restore marine infrastructure through skilled people, disciplined execution, and an uncompromising commitment to safety." },
    { h: "Vision", p: "To build an enduring company defined by exceptional people, trusted partnerships, and excellence in marine infrastructure." },
  ],
  values: [
    { h: "Intelligence", p: "Think critically" },
    { h: "Integrity", p: "Act with conviction" },
    { h: "Initiative", p: "Lead the way" },
  ],
};

function CoastalStandard() {
  return (
    <section className="cst-section" aria-labelledby="cst-h">
      <div className="ceg-container">
        <h2 id="cst-h" className="cst-h">The Coastal Standard</h2>
        <div className="cst-grid">
          <img className="cst-photo" src="/assets/projects/pa-dcnr-eastern-dams-outlet-inspection.webp" alt="Coastal crew setting up a confined space entry at a dam" loading="lazy" />
          <div className="cst-statements">
            {COASTAL_STANDARD.statements.map((s) => (
              <div key={s.h}>
                <h3 className="cst-label">{s.h}</h3>
                <p className="cst-statement">{s.p}</p>
              </div>
            ))}
          </div>
        </div>
        <h3 className="cst-label cst-values-label">Core Values</h3>
        <ul className="cst-values">
          {COASTAL_STANDARD.values.map((v) => (
            <li key={v.h}><strong>{v.h}</strong><span>{v.p}</span></li>
          ))}
        </ul>
        <div className="cst-photos">
          <img src="/assets/projects/potomac-river-intake-cleaning.webp" alt="Coastal dive crew working from a barge" loading="lazy" />
          <img src="/assets/projects/njdot-type-2-bridge-culvert-inspections.webp" alt="Diver and tender preparing for a bridge inspection" loading="lazy" />
          <img src="/assets/projects/usna-farragut-field-seawall-qaqc.webp" alt="Cranes on a seawall repair project in Annapolis" loading="lazy" />
        </div>
      </div>
    </section>
  );
}

// ─── About App ───────────────────────────────────────────────────────────────
function AboutApp() {
  const theme = window.CEG_THEMES.drydock;
  const data = window.CEG_DATA;
  const [mobileOpen, setMobileOpen] = useS(false);

  useE(() => {
    document.body.dataset.concept = "drydock";
    document.body.dataset.page = "about";
  }, []);

  const themeStyle = window.applyThemeVars(theme);

  return (
    <div className="ceg-app concept-drydock page-about" style={themeStyle}>
      <window.UtilityBar theme={theme} data={data} />
      <window.Nav theme={theme} data={data} conceptKey="drydock" onMobileOpen={() => setMobileOpen(true)} />
      <main>
        <AboutHero />
        <CoastalStandard />
      </main>
      <window.Footer theme={theme} data={data} />
      <window.MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} data={data} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<AboutApp />);
