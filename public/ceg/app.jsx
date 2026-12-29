// CEG Homepage — Drydock concept (final selection).

const { useState: useS, useEffect: useE } = React;

// Chad's ask, Dec 29: ADCI logo and this exact sentence at the bottom of the homepage.
function AdciMembership() {
  return (
    <section className="adci-member" aria-label="ADCI membership">
      <a href="https://www.adc-int.org" target="_blank" rel="noopener noreferrer">
        <img src="/assets/adci-member-logo.webp" alt="Association of Diving Contractors International" width="232" height="311" loading="lazy" />
      </a>
      <p>Coastal Engineering is a recognized member of the Association of Diving Contractors International (ADCI)</p>
    </section>
  );
}

function App() {
  const theme = window.CEG_THEMES.drydock;
  const data = window.CEG_DATA;
  const [mobileOpen, setMobileOpen] = useS(false);

  useE(() => {
    document.body.dataset.concept = "drydock";
  }, []);

  const themeStyle = window.applyThemeVars(theme);

  return (
    <div className="ceg-app concept-drydock" style={themeStyle}>
      <window.UtilityBar theme={theme} data={data} />
      <window.Nav theme={theme} data={data} conceptKey="drydock" onMobileOpen={() => setMobileOpen(true)} />
      <main>
        {/* Restructured per Kevin's direct ask: "structure identical to
            ballardmc.com." Ballard's homepage is Hero -> one intro section
            (statement/paragraph split, a services teaser, a markets diagram)
            -> Featured Projects -> Footer. Nothing else. That means
            Capabilities (the services accordion), WhyCEG, and FinalCTA are
            off the homepage now — none of those exist on Ballard's homepage
            — but nothing was deleted from the codebase, just unused here;
            Capabilities/WhyCEG aren't rendered anywhere else, FinalCTA still
            is (services hub, markets page). */}
        <window.Hero theme={theme} data={data} conceptKey="drydock" />
        <window.NarrativeIntro data={data} />
        <window.FeaturedProjects theme={theme} data={data} />
        <AdciMembership />
      </main>
      <window.Footer theme={theme} data={data} />
      <window.MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} data={data} />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
