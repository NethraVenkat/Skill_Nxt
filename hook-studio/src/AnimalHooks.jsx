import React, {useState} from 'react';
import AnimalArt from './AnimalArt';
import {animalHooks} from './content';
import {nextObjectIndex, objectArt, storyObjects} from './storyObjects';
import ObjectMicrophone from './ObjectMicrophone';
import './animal-hooks.css';

const cardLines = [
 'What would you say if you could talk to an animal?',
 'Caw! A crow just landed on my window!',
 'Animals have the best stories of all!',
];

export default function AnimalHooks({openCards, onToggleCard, objectIndex, onSelectObject, onExplore}) {
 const [showExample, setShowExample] = useState(false);
 const alternate = storyObjects[objectIndex];

 return <div className="animal-lesson">
  <div className="animal-hook-cards">
   {animalHooks.map(({title, prompt}, index) => (
    <button
     type="button"
     key={title}
     className={'animal-hook-card animal-hook-card-' + index}
     aria-expanded={openCards.includes(index)}
     aria-controls={'animal-hook-prompt-' + index}
     onClick={() => onToggleCard(index)}
    >
     <span className="animal-hook-title">{title}</span>
     <span className="animal-hook-flourish" aria-hidden="true">✦</span>
     <span className="animal-hook-picture">
      <AnimalArt type={index}/>
      <span className="animal-hook-mark" aria-hidden="true">{['?', '✦', ''][index]}</span>
     </span>
     <span className="animal-hook-line">{cardLines[index]}</span>
     <span className="animal-hook-prompt" id={'animal-hook-prompt-' + index} hidden={!openCards.includes(index)}>{prompt}</span>
    </button>
   ))}
  </div>
  {openCards.length === animalHooks.length && <p className="animal-hook-feedback" role="status">Which beginning would you most enjoy saying aloud?</p>}

  <section className="animal-studio" aria-labelledby="animal-studio-heading">
   <div className="animal-studio-stage">
    <h2 id="animal-studio-heading">Your imagination studio</h2>
    <span className="animal-hook-flourish" aria-hidden="true">✦</span>
    <div className="object-voice-stage">
    <button className="animal-stage-trigger story-object-target" type="button"
     onClick={() => {onSelectObject(objectIndex === null ? 2 : nextObjectIndex(objectIndex)); setShowExample(false)}}
     aria-label={alternate ? alternate.name + '. Show the next object' : 'Change the studio object'}>
     <img src="/art/separated/animals-stage.png" alt=""/>
     {alternate && <img className="animal-stage-object" src={objectArt(alternate)} alt=""/>}
     <span className="story-object-switch-label">{alternate ? 'Next object' : 'Change object'} ›</span>
    </button>
    {alternate && <ObjectMicrophone className="stage-corner-mic" name={alternate.name}/>}
    </div>
   </div>
   <div className="animal-studio-example object-voice-stage">
    <img className="animal-studio-dog" src="/art/separated/animals-host.png" alt="A golden puppy in a red bow tie"/>
    <img className="animal-studio-mic" src="/art/separated/opening-microphone.png" alt=""/>
    <img className="animal-studio-books" src="/art/separated/animals-books.png" alt=""/>
    {!alternate && <ObjectMicrophone className="animal-host-mic" name="the dog"/>}
    <div className="animal-example-copy">
     <span>{alternate ? 'Example · ' + alternate.name : 'Example'}</span>
     <button type="button" aria-expanded={showExample} aria-controls="animal-studio-prompt" onClick={() => setShowExample(!showExample)}>{alternate ? alternate.title : 'Ask the dog'}</button>
     <p id="animal-studio-prompt" hidden={!showExample && !alternate}>{alternate ? (showExample ? alternate.sound : alternate.question) : animalHooks[0].line}</p>
     {alternate && <button type="button" className="story-object-practice" onClick={() => onExplore(alternate.id)}>Practice examples</button>}
    </div>
   </div>
  </section>
 </div>;
}
