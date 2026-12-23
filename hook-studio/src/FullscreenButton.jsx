import React,{useEffect,useState} from 'react';
import {Maximize,Minimize} from 'lucide-react';

export default function FullscreenButton() {
 const [active,setActive]=useState(()=>Boolean(document.fullscreenElement));
 const [error,setError]=useState('');

 useEffect(()=>{
  function syncFullscreen(){setActive(Boolean(document.fullscreenElement))}
  document.addEventListener('fullscreenchange',syncFullscreen);
  return ()=>document.removeEventListener('fullscreenchange',syncFullscreen);
 },[]);

 if(!document.fullscreenEnabled) return null;
 const label=active?'Exit full screen':'Enter full screen';

 async function toggleFullscreen(){
  setError('');
  try {
   if(document.fullscreenElement) await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
  } catch {
   setError('This window could not switch to full screen.');
  }
 }

 return <>
  <button type="button" className="icon-btn fullscreen-button" aria-label={label}
   aria-pressed={active} title={label} onClick={toggleFullscreen}>
   {active?<Minimize size={18}/>:<Maximize size={18}/>}
  </button>
  {error&&<span className="fullscreen-notice" role="status">{error}</span>}
 </>;
}
