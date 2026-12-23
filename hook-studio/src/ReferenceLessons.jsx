import React from 'react';
import StorySprite from './StorySprite';
import {nextObjectIndex, objectArt, objectStudioLine, storyObjects} from './storyObjects';
import ObjectMicrophone from './ObjectMicrophone';
import './reference-lessons.css';

const root = '/art/separated/';
const assets = {
 detective: 'detective-props.png',
 pencil: 'pencil-host.png',
 challenge: 'challenge-props.png',
 chest: 'listener-chest.png',
 storyteller: 'finale-storyteller.png',
};

export function ReferenceArt({name, className = '', alt = ''}) {
 return <img className={className} src={root + assets[name]} alt={alt}/>;
}

export function ReferenceHeaderArt({step}) {
 if (step === 2) return <img className="animal-header-art" src={root + 'animals-header.png'} alt=""/>;
 if (step === 3) return <ReferenceArt name="detective" className="reference-header-art"/>;
 if (step === 4) return <StorySprite name="pencil" className="reference-header-art"/>;
 if (step === 5) return <ReferenceArt name="challenge" className="reference-header-art"/>;
 if (step === 6) return <img className="reference-header-art" src="/art/partners.webp" alt=""/>;
 if (step === 7) return <><ReferenceArt name="storyteller" className="reference-header-art finale-header-guide"/><img className="reference-header-art finale-header-mic" src={root + 'opening-microphone.png'} alt=""/></>;
 return null;
}

const topicExamples = [
 'My dog dropped a tiny crown at my feet and waited for me to put it on.',
 'The moment I slipped on the flying shoes, the ground fell away and my adventure began.',
 'The classroom clock struck twelve backwards, and our lunch disappeared.',
 'A tiny star landed in my palm and asked me the way home.',
];

export function ReferenceStudio({step, topicIndex, title, objectIndex, onSelectObject, onExplore}) {
 const alternate = storyObjects[objectIndex];
 const topic = topicIndex >= 0 ? topicIndex : 1;
 const object = ['dog', 'shoe', 'clock', 'star'][topic];
 const chosenName = title || 'Flying shoes';
 const stageSpeaker = alternate?.name ?? ({3:'the moon', 5:chosenName, 6:'the mystery chest'}[step]);

 return <section className={'reference-studio reference-studio-' + step} aria-labelledby="reference-studio-heading">
  <h2 id="reference-studio-heading">Your imagination studio</h2>
  <div className="reference-voice-stage object-voice-stage">
  <button className="reference-mini-stage story-object-target" type="button"
   onClick={() => onSelectObject(objectIndex === null ? step % storyObjects.length : nextObjectIndex(objectIndex))}
   aria-label={alternate ? alternate.name + '. Show the next object' : 'Change the studio object'}>
   <img src={root + 'animals-stage.png'} alt=""/>
   {alternate ? <img className="reference-stage-object" src={objectArt(alternate)} alt=""/> : <>
    {step === 3 && <StorySprite name="moon" className="reference-stage-object"/>}
    {step === 5 && <StorySprite name={object} className="reference-stage-object"/>}
    {step === 6 && <ReferenceArt name="chest" className="reference-stage-object"/>}
   </>}
   <span className="story-object-switch-label">{alternate ? 'Next object' : 'Change object'} ›</span>
  </button>
  {stageSpeaker && <ObjectMicrophone className="stage-corner-mic" name={stageSpeaker}/>}
  </div>

  {alternate ? <div className="reference-topic-example story-object-example" aria-live="polite">
   <div><span className="reference-chip">Example · {alternate.name}</span><blockquote>“{objectStudioLine(alternate, step)}”</blockquote></div>
   <button className="story-object-practice" type="button" onClick={() => onExplore(alternate.id)}>Practice examples</button>
  </div> : <>
  {step === 3 && <div className="reference-moon-example">
   <div><span className="reference-chip">Example</span><blockquote>“Who put the moon in my lunchbox?”</blockquote></div>
   <img src={root + 'olive.webp'} alt=""/>
  </div>}
  {step === 4 && <div className="reference-guide">
   <div className="reference-guide-art object-voice-stage"><span className="reference-chip">Example</span><StorySprite name="pencil"/><ObjectMicrophone name="the pencil"/></div>
   <div><span className="reference-chip">Guide</span><ul><li>Give it a question or a sound.</li><li>Make it sound alive.</li></ul></div>
  </div>}
  {step === 5 && <div className="reference-topic-example">
   <div><span className="reference-chip">{title ? 'My chosen object' : 'Example object'}</span><p>{chosenName}</p></div>
   <div><span className="reference-chip">Example</span><blockquote>{topicExamples[topic]}</blockquote></div>
  </div>}
  {step === 6 && <div className="reference-guide reference-listener-guide">
   <div><span className="reference-chip">Topic</span><p>The Mystery Chest</p></div>
   <div><span className="reference-chip">Guide</span><ul><li>Share a lively first idea.</li><li>Make the listener curious.</li><li>Be ready to revise.</li></ul></div>
   <img src={root + 'animals-books.png'} alt=""/>
  </div>}
  {step === 7 && <div className="reference-finale-example">
   <div><span className="reference-chip">Example</span><blockquote>“I found a key, and it didn’t fit any of the locks in my house.”</blockquote></div>
   <ReferenceArt name="storyteller"/>
  </div>}
  </>}
 </section>;
}
