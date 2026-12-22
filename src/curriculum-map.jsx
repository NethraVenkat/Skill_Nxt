import React from 'react';

const levels = ['Beginner', 'Easy', 'Medium', 'Easy', 'Medium', 'Hard', 'Medium', 'Hard'];
const stages = ['Start Learning', 'Practice', 'Apply', 'Achieve'];

export function CurriculumMap({ chapters, completed, resume }) {
  const completedCount = chapters.filter(([id]) => completed.includes(id)).length;
  const next = chapters.find(([id]) => !completed.includes(id));
  const current = chapters.find(([id]) => id === resume && !completed.includes(id)) ?? next;
  const stage = Math.min(3, Math.floor(completedCount / 2));
  return <div className="curriculum-map">
    <section className="cm-banner" aria-labelledby="cm-title">
      <div className="cm-banner-copy"><h1 id="cm-title">Robotics <em>Learning Modules</em></h1><p>Explore, learn, and master the core concepts of robotics with interactive lessons, hands-on simulations, and real-world examples.</p></div>
      <div className="cm-hologram" aria-hidden="true"><svg viewBox="0 0 100 100" fill="none" stroke="currentColor"><path d="m50 6 34 18v43L50 87 16 67V24ZM16 24l34 19 34-19M50 43v44M50 6v37M16 67l34-24 34 24" /><path d="m36 35 14-8 14 8v21L50 66l-14-10Z" /></svg></div>
      <div className="cm-path-row"><ol className="cm-path" aria-label="Your learning journey" style={{'--stage':stage / 3}}>{stages.map((label,index) => <li key={label} aria-current={index === stage ? 'step' : undefined} data-reached={index <= stage}><span>{index + 1}</span><strong>{label}</strong></li>)}</ol><a className="cm-continue" href={current ? '#curriculum/' + current[0] : '#progress'}><span aria-hidden="true">▶</span> {next ? 'Continue Learning' : 'View My Progress'} <span aria-hidden="true">→</span></a></div>
    </section>
    <section className="cm-grid" aria-label="Learning modules">
      {chapters.map(([id,title,description],index) => <article className="cm-card" key={id} data-level={levels[index]?.toLowerCase()} data-complete={completed.includes(id)}>
        <span className="cm-number" aria-label={'Module ' + (index + 1)}>{completed.includes(id) ? '✓' : String(index + 1).padStart(2,'0')}</span>
        {id === current?.[0] && <span className="cm-recommended">Recommended <span aria-hidden="true">★</span></span>}
        <div className="cm-card-copy"><h2>{title}</h2><p>{index === 0 ? 'Discover the hidden signal in robotic systems.' : description + '.'}</p></div>
        <span className="cm-card-art" aria-hidden="true" style={{'--art-x':(index % 4) / 3 * 100 + '%','--art-y':Math.floor(index / 4) * 100 + '%'}} />
        <div className="cm-card-bottom"><span className="cm-level"><span aria-hidden="true"><i /><i /><i /></span>{levels[index]}</span><a href={'#curriculum/' + id} aria-label={(completed.includes(id) ? 'Review ' : 'Start ') + title}>{completed.includes(id) ? 'Review Module' : 'Start Module'} <span aria-hidden="true">→</span></a></div>
      </article>)}
    </section>
    <p className="cm-footer"><span aria-hidden="true">⌄</span> Start Your Robotics Journey <span aria-hidden="true">⌄</span></p>
  </div>;
}
