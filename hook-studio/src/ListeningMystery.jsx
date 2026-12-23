import React, {useState} from 'react';
import {Check, ChevronRight, Play, Sparkles} from 'lucide-react';
import {nextObjectIndex, objectArt, storyObjects} from './storyObjects';
import ObjectMicrophone from './ObjectMicrophone';
import './story-objects.css';

export default function ListeningMystery({objectIndex, onSelectObject, onExplore}) {
 const index = objectIndex ?? 0;
 const [revealed, setRevealed] = useState(false);
 const [showIdea, setShowIdea] = useState(false);
 const object = storyObjects[index];

 function nextMystery() {
  onSelectObject(nextObjectIndex(index));
  setRevealed(false);
  setShowIdea(false);
 }

 function toggleReveal() {
  if (!revealed && objectIndex === null) onSelectObject(index);
  setRevealed(value => !value);
  setShowIdea(false);
 }

 return <div className="mystery-page">
  <div className="mystery-hero">
   <section className="mystery-quote-card" aria-label="Listening mystery">
    <span className="mystery-card-label"><Sparkles size={16}/> LISTEN CLOSELY</span>
    <blockquote aria-live="polite">“{object.clue}”</blockquote>
    <button className="mystery-reveal" type="button" onClick={toggleReveal} aria-pressed={revealed}>
     {revealed ? <Check size={19}/> : <Play size={19} fill="currentColor"/>}
     {revealed ? 'The speaker is ' + object.speaker : 'Reveal the speaker'}
    </button>
    <button className="mystery-next" type="button" onClick={nextMystery}
     aria-label={'Next mystery, ' + (index + 1) + ' of ' + storyObjects.length}>
     <span>{index + 1} / {storyObjects.length}</span><span aria-hidden="true">·</span> Next mystery <ChevronRight size={14}/>
    </button>
    <div className="mystery-question">{revealed ? 'What else might this ' + object.name.toLowerCase() + ' say?' : 'Who do you think is speaking? What gave it away?'}</div>
   </section>
   <div className="mystery-object-stage object-voice-stage">
   <button className="mystery-bag-stage story-object-target" type="button" onClick={nextMystery}
    aria-label={revealed ? object.name + '. Next mystery' : 'Next mystery, ' + (index + 1) + ' of ' + storyObjects.length}>
    {revealed ? <>
     <span className="mystery-rays" aria-hidden="true">✦</span>
     <img className="bag story-object-hero" src={objectArt(object)} alt=""/>
    </> : <span className="mystery-hidden-speaker" aria-hidden="true"><span>?</span><small>Who’s hiding here?</small></span>}
   </button>
   {revealed && <ObjectMicrophone name={object.name}/>}
   </div>
  </div>
  <section className="mystery-studio" aria-label="Your imagination studio">
   <div className="mystery-studio-title"><span/>Your imagination studio<span/></div>
   <div className="mystery-studio-art object-voice-stage">
    <button className="mystery-mini-stage" type="button" onClick={nextMystery} aria-label="Show the next mystery object">
     <img src="/art/separated/stage.webp" alt=""/>
     {revealed && <img className="mystery-mini-bag" src={objectArt(object)} alt=""/>}
    </button>
    {revealed && <ObjectMicrophone name={object.name}/>}
   </div>
   <div className="mystery-studio-copy">
    <span className="mystery-example-label">EXAMPLE</span>
    <h2>{revealed ? object.title : 'Give the speaker a voice'}</h2>
    {revealed ? <>
     <p>{showIdea ? '“' + object.voice + '”' : 'Imagine what your object might say next.'}</p>
     <div className="mystery-example-actions">
      <button type="button" aria-expanded={showIdea} onClick={() => setShowIdea(value => !value)}>Try this idea <Sparkles size={15}/></button>
      <button className="story-object-practice" type="button" onClick={() => onExplore(object.id)}>Practice examples</button>
     </div>
    </> : <p>Reveal the speaker to try an opening in its voice.</p>}
   </div>
   <img className="mystery-guide" src="/art/separated/coach.webp" alt=""/>
  </section>
 </div>;
}
