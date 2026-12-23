import React,{useState,useEffect,useRef,useCallback,useMemo} from 'react';
import {createRoot} from 'react-dom/client';
import {Play,Pause,Volume2,VolumeX,BookOpen,Check,Star,Printer,RotateCcw,ChevronLeft,ChevronRight,Sparkles,Clock,Eye,EyeOff,Mic, X,Menu} from 'lucide-react';
import {lessons,types,moonHooks,topics} from './content';
import './styles.css';
import './enhancements.css';
import './stage.css';
import './cinema.css';
import CinemaAtmosphere from './CinemaAtmosphere';
import {initial,readSave,switchLearner,sheetChecks,updateHook,sessionCompletion} from './session';
import {useLessonTimer} from './useLessonTimer';
import AnimalHooks from './AnimalHooks';
import {ReferenceArt, ReferenceHeaderArt, ReferenceStudio} from './ReferenceLessons';
import StorySprite from './StorySprite';
import SharingStage from './SharingStage';
import ClassFlow from './ClassFlow';
import './storybook.css';
import './approved-design.css';
import './viewport.css';
import Welcome from './Welcome';
import OpeningComparison from './OpeningComparison';
import ListeningMystery from './ListeningMystery';
import ObjectMicrophone from './ObjectMicrophone';
import TeacherGuide from './TeacherGuide';
import './audit-fixes.css';
import {trapDialogTab} from './dialogFocus';
import {usePractice} from './usePractice';
import {confirmedRounds,practiceTracks} from './practice';
import './practice.css';
import LearningLab from './LearningLab';
import './immersive.css';
import './generated-pages.css';
import './layered-pages.css';
import FullscreenButton from './FullscreenButton';

import {BarChart3, SlidersHorizontal} from 'lucide-react';
import {exampleRecord, GuideStudio, ProgressWorkspace, WorkspaceDialog} from './LearningWorkspace';
import {normalizeAppearance, normalizeProgress, readLearningStorage, topicGuides, topicKey} from './learning';

function App(){
 const [s,setS]=useState(readSave),[notes,setNotes]=useState(false),[menu,setMenu]=useState(false),[muted,setMuted]=useState(true),[definition,setDefinition]=useState(false),[idea,setIdea]=useState(false),[storageError,setStorageError]=useState(false),[reset,setReset]=useState(false),[audioMessage,setAudioMessage]=useState(''),[sharing,setSharing]=useState(false);
 const [guideProfile,setGuideProfile]=useState(()=>readLearningStorage('hook-guide-v1',null));
 const [learningProgress,setLearningProgress]=useState(()=>normalizeProgress(readLearningStorage('hook-progress-v1',{})));
 const [workspace,setWorkspace]=useState(null);
 const [storyObjectIndex,setStoryObjectIndex]=useState(null);
 const [exampleTopic,setExampleTopic]=useState(null);
 const learningTopic=workspace==="examples"&&exampleTopic ? exampleTopic : topicKey(s.step,s.topic);
 const openExamples=topic=>{setExampleTopic(typeof topic==="string"?topic:null);setWorkspace("examples")};
 const learningLearner=s.mode==='pair'?(s.learner===1?'pair-b':'pair-a'):'classroom';
 const progressId=learningLearner+':'+s.step+':'+learningTopic;
 const appearance=useMemo(()=>normalizeAppearance(guideProfile ?? {guide:topicGuides[learningTopic]}),[guideProfile,learningTopic]);
 const changeAppearance=changes=>setGuideProfile(previous=>normalizeAppearance({...normalizeAppearance(previous ?? appearance),...changes}));
 const resetAppearance=()=>setGuideProfile(null);
 const updateProgress=(id,topic,update)=>setLearningProgress(previous=>({...previous,[id]:update(exampleRecord(previous,id,topic))}));
 useEffect(()=>{
  try{localStorage.setItem('hook-guide-v1',JSON.stringify(guideProfile))}catch{setStorageError(true)}
 },[guideProfile]);
 useEffect(()=>{
  try{localStorage.setItem('hook-progress-v1',JSON.stringify(learningProgress))}catch{setStorageError(true)}
 },[learningProgress]);
 const patch=v=>setS(p=>({...p,...v}));const active=lessons[s.step];
 const practice=usePractice(),round=practice.round?.step===s.step?practice.round:null;
 const [practiceSummary,setPracticeSummary]=useState('');
 const practiceTimer=round?{key:`practice:${practice.state.active}:${practice.state.index}`,seconds:round.minutes*60}:null;
 const {timer,running,setRunning,resetTimer,resetFor,clearTimers}=useLessonTimer(s.step,practiceTimer);
 const stopPractice=()=>{const id=practice.state.active;if(id)setPracticeSummary(`${practiceTracks[id].title} ended. ${confirmedRounds(practice.state,id)} of ${practiceTracks[id].rounds.length} rounds confirmed by the teacher. Your hook sheets are saved.`);practice.stop();setNotes(false)};
 const startPractice=(id,index)=>{const next=practiceTracks[id].rounds[index];resetFor(`practice:${id}:${index}`,next.minutes*60);practice.start(id,index);patch({step:next.step,lastStep:next.step});setNotes(false);setMenu(false);setPracticeSummary('')};
 const checks=sheetChecks(s),ready=Object.values(checks).every(Boolean),completion=sessionCompletion(s);
 const closeSharing=useCallback(()=>setSharing(false),[]);
 const dialogRef=useRef(null),headingRef=useRef(null),previousFocus=useRef(null);
 const changeLearner=i=>setS(p=>switchLearner(p,i));
 const learnerPicker=s.mode==='pair'&&s.step>=5?<div className="learner-bar"><span>MY HOOK SHEET</span><div className="segmented" aria-label="Choose learner">{['Partner A','Partner B'].map((name,i)=><button key={name} aria-pressed={s.learner===i} className={s.learner===i?'active':''} onClick={()=>changeLearner(i)}>{name}</button>)}</div><span>Each partner’s work is saved separately.</span></div>:null;
 useEffect(()=>{if(s.step>=0)headingRef.current?.focus({preventScroll:true})},[s.step]);
 useEffect(()=>{const close=e=>{if(e.key==='Escape'){setNotes(false);setMenu(false);setReset(false)}};document.addEventListener('keydown',close);return()=>document.removeEventListener('keydown',close)},[]);
 useEffect(()=>{if(!reset)return;const dialog=dialogRef.current,previous=document.activeElement;dialog.showModal();return()=>{dialog.close();previous?.focus()}},[reset]);
 useEffect(()=>{if(!menu)return;const sidebar=document.querySelector('.sidebar.mobile-open'),previous=document.activeElement;if(!sidebar)return;sidebar.querySelector('button')?.focus();const trap=e=>{if(e.key!=='Tab')return;const buttons=[...sidebar.querySelectorAll('button')].filter(b=>b.offsetParent!==null),first=buttons[0],last=buttons[buttons.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}};sidebar.addEventListener('keydown',trap);return()=>{sidebar.removeEventListener('keydown',trap);previous?.focus()}},[menu]);
 useEffect(()=>{try{localStorage.setItem('hook-studio-v1',JSON.stringify(s))}catch{setStorageError(true)}},[s]);
 useEffect(()=>{setDefinition(false);setIdea(false);document.querySelector('.lesson-main')?.scrollTo(0,0);window.scrollTo(0,0);window.speechSynthesis?.cancel()},[s.step]);
 function speak(text){if(!('speechSynthesis'in window)){setAudioMessage('Audio is unavailable here. Read the visible line aloud.');return}setMuted(false);window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.rate=.88;setAudioMessage('');u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))setAudioMessage('Audio playback is unavailable. Read the visible line aloud.')};window.speechSynthesis.speak(u)}
 const go=i=>{practice.stop();setPracticeSummary('');patch({step:i,lastStep:i>=0?i:s.step>=0?s.step:s.lastStep});setMenu(false)};
 const title=s.topic==='My own idea'?s.custom:s.topic;
 const hookField=(i)=><label className="field-label">{i===0?'My first opening':'My second opening'}<textarea maxLength={700} value={s.hooks[i]} onChange={e=>{const value=e.target.value;setS(p=>updateHook(p,i,value))}} placeholder="One or two sentences is enough…"/></label>;
 const audio=text=><button className="icon-btn" aria-label="Hear this opening" onClick={()=>speak(text)}><Volume2 size={18}/></button>;
 function content(){switch(s.step){
 case 0:return <ListeningMystery objectIndex={storyObjectIndex} onSelectObject={setStoryObjectIndex} onExplore={openExamples}/>;
 case 1:return <OpeningComparison objectIndex={storyObjectIndex} onSelectObject={setStoryObjectIndex} vote={s.vote} onVote={vote=>patch({vote})} onSpeak={speak} definition={definition} onDefinition={()=>setDefinition(!definition)} onExplore={openExamples}/>;
 case 2:return <AnimalHooks objectIndex={storyObjectIndex} onSelectObject={setStoryObjectIndex} onExplore={openExamples} openCards={s.cards} onToggleCard={index=>setS(previous=>({...previous,cards:previous.cards.includes(index)?previous.cards.filter(card=>card!==index):[...previous.cards,index]}))}/>;
 case 3:{const h=moonHooks[s.detective];return <div className="detective"><div className="moon-illustration object-voice-stage"><StorySprite name="moon" label="A glowing moon floating above an open lunchbox"/><ObjectMicrophone name="the moon"/></div><div className="detective-openings flex justify-center gap-2 mb-5">{moonHooks.map((_,i)=><button className={`step-dot ${s.detective===i?'current':''}`} key={i} onClick={()=>patch({detective:i,feedback:''})} aria-label={`Opening ${i+1}`}>{s.solved.includes(i)?<Check size={14}/>:i+1}</button>)}</div><blockquote>“{h.line}”</blockquote><p className="detective-instruction">What kind of hook is this? Choose one.</p><div className="detective-options flex justify-center flex-wrap gap-3">{types.map((t,i)=><button className="secondary" key={t} onClick={()=>patch({feedback:i===h.answer?h.feedback:h.clue,solved:i===h.answer?[...new Set([...s.solved,s.detective])]:s.solved})}>{t}</button>)}</div>{s.feedback&&<div className="response" role="status">{s.feedback}</div>}{s.solved.includes(s.detective)&&s.detective<2&&<button className="text-button" onClick={()=>patch({detective:s.detective+1,feedback:''})}>Next opening </button>}{s.solved.length===3&&<p className="question">Read your favourite opening the way you think the speaker would say it.</p>}</div>}
 case 4:return <div className="pencil-grid"><div className="pencil-scene object-voice-stage"><ReferenceArt name="pencil" className="pencil-art" alt="A smiling pencil on a wooden stage"/><ObjectMicrophone name="the pencil"/><span className="mini-label">GIVE PAIRS 30 SECONDS TO THINK</span></div><div><div className="two-col">{['If you were the pencil, what would you ask the person holding you?','What sound comes first? What does the pencil say next?'].map((p,i)=><label key={p} className="field-label">{i?'Start with a sound':'Start with a question'}<p className="muted font-normal">{p}</p><textarea value={s.pencil[i]} onChange={e=>patch({pencil:s.pencil.map((v,j)=>i===j?e.target.value:v)})} placeholder="Add the class’s words…"/></label>)}</div><button className="text-button" onClick={()=>setIdea(!idea)}>Show an Idea</button>{idea&&<div className="response"><p>“How would you feel if you got shorter every time someone did homework?”</p><p>“Whirr! ‘Wait! I’m already shorter than your little finger!’”</p></div>}<p className="question">Two volunteers: give your pencil a voice.</p></div></div>;
 case 5:return <>
  {learnerPicker}
  <div className="phase-strip"><span className={!round&&timer>360?'phase-active':''}>01 · Choose · 1 min</span><span className={!round&&timer<=360&&timer>120?'phase-active':''}>02 · Write · 4 min</span><span className={!round&&timer<=120?'phase-active':''}>03 · Whisper-read · 2 min</span></div>
  <div className="challenge-workspace">
   <section className="challenge-topics">
    <h2>Choose a topic.</h2>
    <div className="topic-grid">{topics.map((t,i)=><button className={`topic ${s.topic===t?'selected':''}`} key={t} aria-pressed={s.topic===t} onClick={()=>patch({topic:t,finished:false})}><StorySprite name={['dog','shoe','clock','star'][i]} className="topic-art"/><span>{["Dog","Flying shoes","Backward clock","Star"][i]}</span><span className="sr-only">{t}</span>{s.topic===t&&<Check size={16}/>}</button>)}</div>
    {s.topic==='My own idea'&&<label className="field-label">My talk title<input value={s.custom} maxLength={150} onChange={e=>patch({custom:e.target.value,finished:false})} placeholder="Your imaginative topic"/></label>}
    <p className="chosen-topic"><strong>My talk:</strong> {title||'Add your talk title above.'}</p>
   </section>
   <section className="challenge-drafts">
    <h2>Write two different story openings.</h2>
    <div className="two-col">{hookField(0)}{hookField(1)}</div>
    <div className="challenge-help"><button className="text-button" onClick={()=>setIdea(!idea)}>Need a starting idea?</button><span className="muted">Try a different hook type for each.</span></div>
    {idea&&<div className="response">What could you ask your audience?<br/>What sound would they hear first?<br/>What surprising thing could you tell them?</div>}
   </section>
  </div>
  <div className={`rehearsal-cue ${timer<=120?'rehearsing':''}`}><Mic size={20}/><div><strong>Whisper-read before you share.</strong><p>Use the last two minutes to hear your words and revise.</p></div></div>
 </>;
 case 6:return <>
  {learnerPicker}
  <div className="listener-workspace">
   <div className="segmented listener-tabs">{['Partner A','Partner B','Choose & revise'].map((p,i)=><button key={p} className={s.partner===i?'active':''} onClick={()=>{if(s.mode==='pair'&&i<2)changeLearner(i);patch({partner:i,showHooks:false})}}>{p} <small>{i===2?'1 min':'2 min'}</small></button>)}</div>
   <div className="listener-stage-grid">
    <div className="listener-scene">
     <img className="partner-illustration" src="/art/partners.webp" alt="Two children taking turns speaking and listening" loading="lazy"/>
     <div className="listener-panel">
      <span className="mini-label">{s.partner===2?'CHOOSE AND REVISE':'LISTENER VIEW'}</span>
      <h3>{s.partner===2?'Which opening leaves them curious?':'Listen to the words first.'}</h3>
      <p>“I’d like to hear more after opening ___ because ___. Now I’m wondering ___.”</p>
     </div>
    </div>
    <div className="listener-drafts">
     <button className="secondary" onClick={()=>patch({showHooks:!s.showHooks})}>{s.showHooks?<EyeOff size={17}/>:<Eye size={17}/>} {s.showHooks?'Hide written hooks':'Show both hooks'}</button>
     {(s.showHooks||s.partner===2)?s.hooks.map((h,i)=><div className="choice-card" key={i}>{hookField(i)}<button className={`secondary ${s.chosen===i?'starred':''}`} disabled={!h.trim()} onClick={()=>patch({chosen:i})}><Star size={17} fill={s.chosen===i?'currentColor':'none'}/> I’ll use this hook</button></div>):<p>Speaker: use your notebook or show the hooks for support. Pause after each opening.</p>}
    </div>
   </div>
  </div>
  <p className="muted mt-4">In pair mode, switch between Partner A and Partner B to keep separate hooks. Read both openings, listen to your partner’s feedback, then star your choice.</p>
 </>;
 case 7:return <>{learnerPicker}<div className="final-grid"><div className="hook-sheet"><span className="mini-label">MY HOOK SHEET</span><h3>My talk: {title||'Choose your topic'}</h3>{s.hooks.map((h,i)=><div className={`sheet-line ${s.chosen===i?'chosen-line':''}`} key={i}><span>Opening {i+1} {s.chosen===i&&<Star size={18} fill="currentColor"/>}</span><p>{h||'Add your opening in the Two-Hook Challenge.'}</p></div>)}<span className="sheet-footer">CRAFTING CREATIVE HOOKS · GRADE 4</span></div><div className="final-aside"><Sparkles size={34}/><h3>Leave the next part<br/>to their imagination.</h3><p>Two volunteers: read your starred opening without revealing what happens next.</p><div className="response">What are you curious about now?</div><ul>{[[checks.different,'Two different openings'],[checks.topic,'One talk topic'],[checks.star,'One starred choice']].map(([ok,t])=><li key={t}>{ok?<Check size={18}/>:<span className="empty-check"/>}{t}</li>)}</ul></div></div><div className="final-share-actions"><button className="primary share-button" disabled={!ready} onClick={()=>setSharing(true)}><Mic size={17}/> Share my starred hook</button><button className="secondary print-button" disabled={!ready} onClick={()=>window.print()}><Printer size={17}/> Print / Save as PDF</button><button className="text-button" onClick={()=>go(5)}>Edit my hooks</button>{!ready&&<p className="validation-hint" role="status">Complete your topic, two different openings, and starred choice before printing or finishing.</p>}</div></>;
 default:return null}}
 return <div data-activity={s.step} className={`app ${s.motion?'':'motion-off'} ${s.step>=5?'focus-scene':''}`}><CinemaAtmosphere/><a className="skip-link" href="#main-content">Skip to activity</a><header className="topbar"><button className="brand" onClick={()=>go(-1)}><span className="brand-icon">h<span>✦</span></span>hook<span className="brand-light">studio</span></button><div className="top-meta"><span className="live-dot"/> GRADE 4 <span className="separator">/</span> COMMUNICATION SKILLS</div><div className="header-actions"><button className="icon-btn workspace-nav" aria-label="Character studio" title="Character studio" onClick={()=>setWorkspace("studio")}><SlidersHorizontal size={19}/></button><button className="icon-btn workspace-nav" aria-label="Learning progress" title="Learning progress" onClick={()=>setWorkspace("progress")}><BarChart3 size={19}/></button><button className="icon-btn" aria-label={s.motion?'Reduce animation':'Enable animation'} aria-pressed={!s.motion} onClick={()=>patch({motion:!s.motion})}><Sparkles size={19}/></button><button className="icon-btn" aria-label={muted?'Enable audio':'Mute audio'} onClick={()=>{setMuted(!muted);if(!muted)window.speechSynthesis?.cancel()}}>{muted?<VolumeX size={19}/>:<Volume2 size={19}/>}</button><button aria-label="Teacher guide" aria-expanded={notes} className={`teacher-btn ${notes?'active':''}`} onClick={()=>setNotes(!notes)}><BookOpen size={17}/><span>Teacher guide</span></button><a className="icon-btn" href="/page-designs/index.html" aria-label="Artwork gallery" title="Artwork gallery"><Eye size={18}/></a><FullscreenButton/></div></header>
 {workspace==='studio'&&<GuideStudio appearance={appearance} motion={s.motion} onChange={changeAppearance} onReset={resetAppearance} onClose={()=>setWorkspace(null)}/>}
 {workspace==="examples"&&s.step>=0&&<WorkspaceDialog title="Practice examples" heading="Your imagination studio" image="examples-banner" onClose={()=>setWorkspace(null)}><LearningLab key={progressId} topic={learningTopic} motion={s.motion} appearance={appearance} onAppearance={changeAppearance} onReset={resetAppearance} progress={learningProgress} progressId={progressId} onProgress={updateProgress}/></WorkspaceDialog>}
 {workspace==='progress'&&<ProgressWorkspace progress={learningProgress} learner={learningLearner} onGo={go} onClose={()=>setWorkspace(null)}/>}
 {s.step<0?<Welcome mode={s.mode} lastStep={s.lastStep} onMode={mode=>patch({mode,finished:false})} onStart={()=>go(s.lastStep)}/>:<div className="lesson-layout"><aside id="lesson-navigation" className={`sidebar ${menu?'mobile-open':''}`}><div className="sidebar-heading"><span>Your journey</span><button className="mobile-close icon-btn" aria-label="Close activities" onClick={()=>setMenu(false)}><X size={18}/></button></div>{lessons.map((l,i)=><button key={l.title} className={`journey-item ${s.step===i?'current':''}`} aria-current={s.step===i?'step':undefined} onClick={()=>go(i)}><span className="journey-number">{i+1}</span><span>{l.title}<small>{l.time} MIN</small></span>{s.step===i&&<span className="current-dot"/>}</button>)}<button className="text-button reset-btn" onClick={()=>setReset(true)}><RotateCcw size={14}/> New session</button></aside><main id="main-content" className="lesson-main"><div className="lesson-topline"><button className="mobile-menu secondary" aria-controls="lesson-navigation" aria-expanded={menu} onClick={()=>setMenu(true)}><Menu size={17}/> Activities</button><span className="breadcrumb">THE SPEAKING STUDIO <span>/</span> ACTIVITY {s.step+1} OF 8</span><div className="timer-controls">{round&&<span className="practice-timer-label">Practice round · {round.minutes} min</span>}<button className={`timer ${running?'running':''}`} disabled={timer===0} onClick={()=>setRunning(!running)} aria-label={round?(running?'Pause practice timer':'Start practice timer'):(running?'Pause activity timer':'Start activity timer')}>{running?<Pause size={14}/>:<Play size={14}/>} {Math.floor(timer/60)}:{String(timer%60).padStart(2,'0')} <span>{timer===0?'Time to reflect':running?'Pause':'Start'}</span></button><button className="icon-btn timer-reset" aria-label={round?'Reset practice timer':'Reset activity timer'} onClick={resetTimer}><RotateCcw size={15}/></button></div></div><><section className="activity animate-in" key={s.step}><div className="activity-heading"><span className="eyebrow">{active.tag}</span><h1 tabIndex={-1} ref={headingRef}>{active.title}</h1><p>{active.desc}</p><ReferenceHeaderArt step={s.step}/></div><ClassFlow step={s.step} timer={timer} round={round}/>{round&&<div className="response practice-context" aria-label="Current practice round"><strong>{practice.track.title} · Round {practice.state.index+1} of {practice.track.rounds.length}: {round.title}</strong><p>{round.guide}</p><span className="muted">Use the existing content below. Its original activity timings stay unchanged; follow the practice timer above for this round. {practice.state.checks[practice.state.active][practice.state.index].filter(Boolean).length} of 4 participation checks confirmed.</span><br/><button className="text-button" onClick={()=>setNotes(true)}>Check speaking & listening</button></div>}<div className="activity-body"><div className="lesson-content">{content()}</div>{s.step>2&&<ReferenceStudio objectIndex={storyObjectIndex} onSelectObject={setStoryObjectIndex} step={s.step} topicIndex={topics.indexOf(s.topic)} title={title} onExplore={openExamples}/>}
</div></section>{s.step===7&&s.mode==='pair'&&!completion.ready&&<div className="pair-completion" role="status">Finish the hook sheet for {completion.missing.join(' and ')} before completing the pair session. <button className="text-button" onClick={()=>go(6)}>Review partner work</button></div>}{practiceSummary&&<p className="response" role="status">{practiceSummary}</p>}<footer className="lesson-footer">{round?<><button className="text-button" onClick={()=>practice.state.index>0?startPractice(practice.state.active,practice.state.index-1):stopPractice()}>{practice.state.index>0?'Previous round':'Return to lesson'}</button><span>Pause, use your written lines, and take turns.</span><button className="primary" onClick={()=>practice.state.index<practice.track.rounds.length-1?startPractice(practice.state.active,practice.state.index+1):stopPractice()}>{practice.state.index<practice.track.rounds.length-1?'Next practice round':'Finish practice'}</button></>:<><button className="text-button" onClick={()=>go(s.step-1)}> {s.step===0?'Welcome':'Back'}</button><span>{s.mode==='classroom'?'Talk together. Discover together.':'Take turns. Give each other time.'}</span>{s.step<7?<button className="primary" onClick={()=>go(s.step+1)}>Continue </button>:<button className="primary" disabled={!completion.ready} onClick={()=>patch({finished:true})}>{s.finished?<Check size={17}/>:<Sparkles size={17}/>} {s.finished?'Session complete':'Finish session'}</button>}</>}</footer>{s.finished&&completion.ready&&s.step===7&&<p className="completion" role="status">Your words have had a real listener. Keep your hook sheet for your next talk.</p>}</></main></div>}
 {notes&&<TeacherGuide lesson={active} step={s.step} practice={practice} onStartPractice={startPractice} onStopPractice={stopPractice} onClose={()=>setNotes(false)}/>}
 {reset&&<dialog className="modal reset-dialog" onKeyDown={trapDialogTab} ref={dialogRef} aria-labelledby="reset-title" onCancel={e=>{e.preventDefault();setReset(false)}}><h2 id="reset-title">Start a fresh story?</h2><p>This removes the hooks saved in this browser. Print your sheet first if you want to keep it.</p><div className="flex gap-3 mt-6"><button className="secondary" onClick={()=>setReset(false)}>Keep my work</button><button className="primary" onClick={()=>{clearTimers();practice.clear();setStoryObjectIndex(null);setPracticeSummary('');setS({...initial,sheets:initial.sheets.map(v=>({...v,hooks:[...v.hooks]}))});setReset(false)}}>Start new session</button></div></dialog>}
 {sharing&&<SharingStage hook={s.hooks[s.chosen]} topic={title} onClose={closeSharing}/>}
 <div className="save-status" role="status">{storageError||practice.storageError?'Browser saving unavailable. Keep a notebook copy.':s.step>=0?'Progress saved on this device':''}{audioMessage&&<span>{audioMessage}</span>}</div>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
