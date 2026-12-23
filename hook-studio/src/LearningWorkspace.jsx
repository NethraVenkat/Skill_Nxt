import React, {lazy, Suspense, useEffect, useRef} from 'react';
import {ArrowUpRight, Check, RotateCcw} from 'lucide-react';
import {appearanceOptions, emptyExampleProgress, guides, topicExamples} from './learning';
import {lessons} from './content';
import {trapDialogTab} from './dialogFocus';
import Art from './Art';

const Scene = lazy(() => import('./LearningScene'));

class SceneErrorBoundary extends React.Component {
 state = {failed:false};

 static getDerivedStateFromError() {
  return {failed:true};
 }

 render() {
  if (this.state.failed) return <div className="scene-loading" role="status">The 3D view could not load.</div>;
  return this.props.children;
 }
}

export function LearningScene(props) {
 return <SceneErrorBoundary><Scene {...props}/></SceneErrorBoundary>;
}

const fields = [
 ['hair','Hair',['Short','Long','Curly']],
 ['hairColor','Hair colour',['Guide default','Black','Chestnut','Honey','Plum']],
 ['skin','Skin tone',['Guide default','Porcelain','Tan','Copper','Umber']],
 ['outfit','Outfit',['Explorer','Teacher','Astronaut']],
 ['accessory','Accessory',['None','Glasses','Cap']],
 ['color','Outfit colour',['Ocean','Lavender','Terracotta','Forest']],
 ['animation','Preview animation',['Idle','Wave','Walk','Think','Celebrate']],
];

export function WorkspaceDialog({title, heading, image, artwork, onClose, children}) {
 const ref = useRef(null);
 useEffect(() => {
  const dialog = ref.current;
  const previous = document.activeElement;
  dialog.showModal();
  return () => {
   dialog.close();
   previous?.focus();
  };
 }, []);
 return <dialog ref={ref} className={`workspace-dialog workspace-${image}`} aria-label={title}
  onKeyDown={event => {if (event.target.closest('dialog') === event.currentTarget) trapDialogTab(event)}}
  onCancel={event => {if (event.target === event.currentTarget) {event.preventDefault();onClose()}}}>
   <header className={`workspace-banner ${image}`}>
   <div><span>{title}</span><h2>{heading}</h2></div>
   {artwork && <img className="workspace-banner-art" src={artwork} alt=""/>}
   <button className="lab-button" onClick={onClose}>Close</button>
   </header>
   <div className="workspace-content">{children}</div>
 </dialog>;
}

export function GuideStudio({appearance, onChange, onReset, motion, onClose}) {
 return <WorkspaceDialog title="Character studio" heading="Make your guide your own." image="studio-banner" onClose={onClose}>
  <div className="studio-grid">
   <div className="studio-preview">
    <Suspense fallback={<div className="scene-loading">Preparing the live preview…</div>}>
     <LearningScene appearance={appearance} object={null} motion={motion} preview/>
    </Suspense>
    <p>Live 3D preview · Drag to rotate</p>
   </div>
   <div className="guide-customizer studio-customizer">
    <fieldset><legend>Choose your guide</legend>
     <div className="guide-choices">{guides.map(guide => <button key={guide.id}
      data-guide={guide.id} aria-pressed={appearance.guide === guide.id} onClick={() => onChange({guide:guide.id})}>
      <Art name={guide.id}/>
      <strong>{guide.name}</strong><small>{guide.role}</small>
     </button>)}</div>
    </fieldset>
   </div>
   <div className="studio-settings">
    <div className="appearance-options">{fields.map(([field,label,labels]) => {
     const pet = guides.find(guide => guide.id === appearance.guide)?.pet;
     const petLabel = field === 'skin' ? (pet === 'owl' ? 'Feather colour' : 'Coat colour') : field === 'hair' ? 'Tuft style' : field === 'hairColor' ? 'Tuft colour' : label;
     return <label key={field}>{pet ? petLabel : label}
     <select value={appearance[field] ?? ''} onChange={event => onChange({[field]:event.target.value})}>
      {appearanceOptions[field].map((value,index) => <option value={value} key={value}>{labels[index]}</option>)}
     </select>
    </label>})}</div>
    <button className="lab-button subtle studio-reset" onClick={onReset}><RotateCcw size={14}/> Reset guide</button>
   </div>
  </div>
 </WorkspaceDialog>;
}

export function ProgressWorkspace({progress, learner, onGo, onClose}) {
 const entries = Object.entries(progress).filter(([id]) => id.startsWith(learner + ':'));
 const complete = entries.reduce((sum,[,record]) => sum + record.examples.filter(example => example.completed).length,0);
 const activities = new Set(entries.filter(([,record]) => record.examples.every(example => example.completed)).map(([id]) => id.split(':')[1]));
 return <WorkspaceDialog title="Learning progress" heading="Your rehearsal journal." image="progress-banner" artwork="/art/separated/progress-journal.png" onClose={onClose}>
  <div className="progress-summary">
   <div><strong>{complete}</strong> Examples completed</div>
   <div><strong>{activities.size} / {lessons.length}</strong> Activities with a full example set</div>
  </div>
  <ol className="progress-list">{lessons.map((lesson,step) => {
   const records = entries.filter(([id]) => Number(id.split(':')[1]) === step);
   const best = records.reduce((count,[,record]) => Math.max(count,record.examples.filter(example => example.completed).length),0);
   const total = records[0]?.[1].examples.length ?? topicExamples.bag.length;
   return <li key={lesson.title}>
    <button onClick={() => {onClose();onGo(step)}}>
     <span>{best === total ? <Check size={17}/> : <span className="progress-number">{step + 1}</span>}{lesson.title}</span>
     <progress max={total} value={best} aria-hidden="true"/>
     <span>{best} / {total}<ArrowUpRight size={15}/></span>
    </button>
   </li>;
  })}</ol>
 </WorkspaceDialog>;
}

export function exampleRecord(progress, id, topic) {
 return progress[id] ?? {index:0, examples:topicExamples[topic].map(() => emptyExampleProgress)};
}
