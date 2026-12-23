import React,{useEffect,useRef} from 'react';
import {X} from 'lucide-react';
import {trapDialogTab} from './dialogFocus';
import PracticeGuide from './PracticeGuide';
export default function TeacherGuide({lesson,onClose,practice,step,onStartPractice,onStopPractice}){
 const ref=useRef(null),closeRef=useRef(onClose);closeRef.current=onClose;
 useEffect(()=>{const dialog=ref.current,previous=document.activeElement,overflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';return()=>{dialog.close();document.body.style.overflow=overflow;previous?.focus()}},[]);
 return <dialog ref={ref} className="teacher-drawer" aria-label="Teacher guide" onKeyDown={trapDialogTab} onCancel={e=>{e.preventDefault();closeRef.current()}}>
 <button className="icon-btn drawer-close" aria-label="Close guide" onClick={onClose} autoFocus><X/></button>
 <span className="eyebrow">FACILITATOR NOTES</span><h2>{lesson?.title||'A little preparation'}</h2>
 <p>{lesson?.teacher||'Prepare a notebook, pencil, and a schoolbag. Use one projected screen or let pairs share a device. The lesson teaches questions, sound effects, and bold statements as opening hooks.'}</p>
 <div className="module-objective"><strong>Learning objective</strong><p>Students can open a short talk with a question, a sound effect, or a bold statement that makes the audience want to hear more.</p><strong>Student task</strong><p>Write two different opening hooks for the same imaginative talk, read both to a partner, and choose one using the partner’s feedback.</p><strong>Deliverable</strong><p>A written list containing the talk title, two hooks, and a star beside the chosen hook.</p><strong>Materials</strong><p>Notebook, pencil, and a schoolbag for the opening demonstration.</p></div>
 <div className="response"><strong>Make room for a first try.</strong><p>Learners may pause, restart, and use their written lines. Whole-class sharing stays voluntary.</p></div>
 <PracticeGuide practice={practice} step={step} onStart={onStartPractice} onStop={onStopPractice}/>
 <p className="muted">The timer is a pacing guide. It never moves the lesson forward automatically. These notes are visible if you are projecting this screen.</p>
 </dialog>
}
