const capabilityGroups = [
  { number: '01', title: 'Fleet visibility', description: 'A unified aircraft register and operational timeline for every tail in your fleet.' },
  { number: '02', title: 'Maintenance control', description: 'Coordinate planned work, reported defects, inspections and task dependencies.' },
  { number: '03', title: 'Parts traceability', description: 'Follow serialized components from receipt through installation, removal and quarantine.' },
  { number: '04', title: 'Reliability intelligence', description: 'Turn maintenance history into explainable, human-reviewed operational insights.' },
];

export default function App() {
  return (
    <main className="shell">
      <nav className="topbar" aria-label="Main navigation">
        <a className="brand" href="/" aria-label="HangarIQ home">
          <span className="brand-mark">H</span>
          <span>Hangar<span className="brand-light">IQ</span></span>
        </a>
        <span className="environment">FOUNDATION PREVIEW</span>
      </nav>
      <section className="hero">
        <p className="eyebrow">AVIATION OPERATIONS · BUILT FOR TRACEABILITY</p>
        <h1>Maintenance clarity.<br /><span>Fleet confidence.</span></h1>
        <p className="intro">One operational workspace for aircraft records, maintenance execution, component history and fleet reliability intelligence.</p>
        <div className="hero-meta"><span className="status-dot" /> Platform foundation initialized <span className="meta-divider">/</span> <span>Milestone 1</span></div>
      </section>
      <section className="capabilities" aria-labelledby="capabilities-title">
        <div className="section-heading">
          <div><p className="eyebrow">THE HANGARIQ WORKSPACE</p><h2 id="capabilities-title">Designed around the aircraft lifecycle</h2></div>
          <p className="section-note">A modular foundation for complex maintenance operations.</p>
        </div>
        <div className="capability-grid">
          {capabilityGroups.map((item) => (
            <article className="capability-card" key={item.number}>
              <span className="card-number">{item.number}</span><h3>{item.title}</h3><p>{item.description}</p>
            </article>
          ))}
        </div>
      </section>
      <footer><span>HANGARIQ / ENGINEERING FOUNDATION</span><span>Demo interface · Synthetic data only</span></footer>
    </main>
  );
}
