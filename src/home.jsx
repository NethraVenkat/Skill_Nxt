import React from 'react';

const features = [
  { id: 'arm', title: 'Robotics Learning', description: 'Master robotics, one discovery at a time.', href: '#curriculum', action: 'Learn More' },
  { id: 'rover', title: 'Hands-on Projects', description: 'Build, test, and bring your ideas to life.', href: '#lab', action: 'Explore' },
  { id: 'robot', title: 'Advanced Simulation', description: 'Experiment with signals and robot systems.', href: '#roboforge', action: 'Try Now' },
  { id: 'chip', title: 'Smart Analytics', description: 'Follow your progress and every breakthrough.', href: '#progress', action: 'View Insights' },
];

export function Home() {
  return <main className="robo-home" id="content" tabIndex={-1}>
    <section className="home-hero" aria-labelledby="home-title">
      <div className="home-copy">
        <p className="home-welcome"><span aria-hidden="true" /> Welcome to RoboLab <span aria-hidden="true">🚀</span></p>
        <h1 id="home-title">Explore. Learn.<br /><em>Build</em> the Future.</h1>
        <p className="home-intro">An interactive robotics platform to learn, experiment, and innovate with cutting-edge technology.</p>
        <p className="home-invitation">Discover how robots sense the world. Test your ideas, follow the clues, and turn your curiosity into something extraordinary.</p>
        <div className="home-actions">
          <a className="home-start" href="#overview"><span aria-hidden="true">▶</span> Start Learning <span aria-hidden="true">→</span></a>
          <a className="home-explore" href="#curriculum"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg> Explore Modules</a>
        </div>
      </div>
      <div className="home-tech-scene" aria-hidden="true">
        <svg className="home-tech-circuits" viewBox="0 0 280 280" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path className="home-tech-orbit" d="M140 31 235 86v110l-95 55-95-55V86Z" /><path className="home-tech-orbit" d="m140 61 69 40v79l-69 40-69-40v-79Z" />
          <path d="M103 115 64 76H39m139 37 35-35h29M178 171l37 37h26M103 170l-33 33H35M140 86V48m0 147v38" />
          <circle cx="140" cy="140" r="53" /><circle cx="140" cy="140" r="64" strokeDasharray="3 9" />
          <rect x="17" y="52" width="48" height="40" rx="10" /><path d="M27 79V64h27v15Zm1-2 8-7 6 5 6-8 5 9" />
          <rect x="215" y="50" width="46" height="46" rx="12" /><path d="M224 72h5l4-10 7 23 5-13h7" />
          <rect x="215" y="187" width="46" height="46" rx="12" /><path d="m238 195 15 8v15l-15 8-15-8v-15Zm0 0v31m-15-23 15 8 15-8" />
          <circle cx="35" cy="203" r="4" /><circle cx="140" cy="48" r="4" /><circle cx="140" cy="233" r="4" />
        </svg>
        <span className="home-art home-art-chip home-tech-chip" />
        <span className="home-tech-caption">IMAGINE · EXPERIMENT · CREATE</span>
      </div>
      <p className="home-motto" aria-hidden="true">Think<br /><span>Code</span><br />Innovate</p>
    </section>
    <section className="home-features" aria-label="Explore RoboLab">
      {features.map(feature => <a className={'home-feature home-feature-' + feature.id} key={feature.id} href={feature.href}>
        <span className={'home-art home-art-' + feature.id} aria-hidden="true" />
        <div><h2>{feature.title}</h2><p>{feature.description}</p><span className="home-feature-action">{feature.action} <span aria-hidden="true">→</span></span></div>
      </a>)}
    </section>
  </main>;
}
