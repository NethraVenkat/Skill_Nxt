import React, {useState} from 'react';
import {Check, ChevronRight, Volume2} from 'lucide-react';
import {nextObjectIndex, objectArt, storyObjects} from './storyObjects';
import ObjectMicrophone from './ObjectMicrophone';
import './opening-comparison.css';

const examples = storyObjects.map((object, index) => ({
  ...object,
  openings: index === 0 ? [
   'It was a normal Saturday morning, and I was about to start my chores. Then I heard a strange sound outside.',
   'A loud crash shook the house! I dropped my book and ran to the window. Something unusual was in our yard.',
  ] : [object.ordinary, object.sound],
  sample: index === 0 ? 'I thought it was just a quiet day at the park. But then I found a mystery box under a bench!' : object.surprise,
}));

const art = name => '/art/separated/opening-' + name + '.png';

export default function OpeningComparison({objectIndex, onSelectObject, vote, onVote, onSpeak, definition, onDefinition, onExplore}) {
 const exampleIndex = objectIndex ?? 0;
 const [otherVotes, setOtherVotes] = useState({});
 const example = examples[exampleIndex];
 const selectedArt = objectIndex === null ? art('backpack') : objectArt(example);
 const currentVote = exampleIndex === 0 ? vote : otherVotes[exampleIndex];
 const choose = index => {
  if (exampleIndex === 0) onVote(index);
  else setOtherVotes(previous => ({...previous, [exampleIndex]: index}));
 };

 return <div className="opening-lesson">
  <div className="opening-match object-voice-stage">
   {example.openings.map((line, index) => (
    <article className={'opening-sheet opening-sheet-' + index} key={index}>
     <img className="opening-microphone" src={art('microphone')} alt=""/>
     <h2>Opening {index === 0 ? 'A' : 'B'}</h2>
     <blockquote>{line}</blockquote>
     <span className="opening-flourish" aria-hidden="true">✦</span>
     <div className="opening-vote-row">
      <button className="opening-green-button" aria-pressed={currentVote === index} onClick={() => choose(index)}>
       {currentVote === index && <Check size={18}/>} I’d keep listening
      </button>
      <button className="opening-listen" aria-label={'Hear opening ' + (index === 0 ? 'A' : 'B')} onClick={() => onSpeak(line)}>
       <Volume2 size={19}/>
      </button>
     </div>
    </article>
   ))}
   <button className="opening-backpack story-object-target" type="button" onClick={() => onSelectObject(nextObjectIndex(exampleIndex))}
    aria-label={example.name + '. Show the next object and its openings'} title="Change the example object">
    <img src={selectedArt} alt=""/>
   </button>
   <ObjectMicrophone className="opening-hero-mic" name={example.name}/>
  </div>
  {currentVote != null && <p className="opening-vote-feedback" role="status">What do you hope the speaker says next?</p>}

  <section className="opening-studio" aria-labelledby="opening-studio-title">
   <h2 id="opening-studio-title"><span aria-hidden="true">✦</span> Your imagination studio <span aria-hidden="true">✦</span></h2>
   <div className="opening-mini-stage object-voice-stage">
    <button className="opening-stage-art" type="button" onClick={() => onExplore(example.id)} aria-label={'Open practice examples for ' + example.name}>
     <img src={art('stage')} alt=""/>
    </button>
    <button className="opening-mini-object story-object-target" type="button"
     onClick={() => onSelectObject(nextObjectIndex(exampleIndex))} aria-label={example.name + '. Show the next object'}>
     <img src={selectedArt} alt=""/>
    </button>
    <ObjectMicrophone name={example.name}/>
   </div>
   <div className="opening-definition">
    <button className="opening-green-button" onClick={onDefinition} aria-expanded={definition} aria-controls="opening-hook-tip">
     What is a hook? <ChevronRight size={20}/>
    </button>
    <p>A strong and interesting opening that makes the listener want to hear more.</p>
    {definition && <p id="opening-hook-tip">A hook is an opening that makes your audience want to hear what comes next.</p>}
   </div>
   <div className="opening-studio-example">
    <h3>Example: A surprising opening</h3>
    <blockquote>{example.sample}</blockquote>
   </div>
   <img className="opening-chest" src={art('chest')} alt=""/>
   <div className="opening-example-picker" role="group" aria-label="Choose an example pair">
    {examples.map(({name}, index) => (
     <button key={name} aria-pressed={exampleIndex === index} onClick={() => onSelectObject(index)}>
      {name}
     </button>
    ))}
   </div>
  </section>
 </div>;
}
