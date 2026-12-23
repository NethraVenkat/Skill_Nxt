import React from 'react';
import {ChevronRight,Clock,Images,Layers,MicOff,Users,UsersRound} from 'lucide-react';
import Art from './Art';
import './welcome-reference.css';

export default function Welcome({mode,lastStep,onMode,onStart}) {
 return <main id="main-content" className="welcome approved-welcome immersive-welcome reference-welcome">
  <div className="homepage-layout">
   <div className="homepage-copy">
    <h1><span>Make them</span><span>lean in.</span></h1>
    <p>Explore engaging story openings that grab your audience and set the scene.</p>
    <div className="homepage-modes" aria-label="Presentation mode">
     <button type="button" aria-pressed={mode==='classroom'} onClick={()=>onMode('classroom')}><Users/> Classroom</button>
     <button type="button" aria-pressed={mode==='pair'} onClick={()=>onMode('pair')}><UsersRound/> Pair practice</button>
    </div>
    <button type="button" className="homepage-start" onClick={onStart}>{lastStep>0?'Resume my journey':'Let’s make an entrance'}<ChevronRight/></button>
   </div>
   <Art name="coach" className="homepage-coach" label="A welcoming story coach with a brass microphone and open storybook"/>
  </div>
  <ul className="homepage-rail" aria-label="About this lesson">
   <li><Clock/><span>33 minutes</span></li>
   <li><Layers/><span>8 activities</span></li>
   <li><MicOff/><span>Microphone optional</span></li>
   <li><a href="/page-designs/index.html"><Images/><span>Artwork gallery</span></a></li>
  </ul>
 </main>;
}
