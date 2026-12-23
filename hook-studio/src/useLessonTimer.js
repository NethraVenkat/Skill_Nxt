import {useEffect,useRef,useState} from 'react';
import {lessons} from './content';
const key='hook-studio-timers-v1';
function read(){try{const v=JSON.parse(localStorage.getItem(key)||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}}
export function useLessonTimer(step,practice){
 const saved=useRef(read()),last=useRef(Date.now());
 const id=practice?.key??step,duration=practice?.seconds??(lessons[step]?.time||3)*60;
 const restore=()=>Number.isFinite(saved.current[id])?Math.max(0,Math.min(duration,saved.current[id])):duration;
 const [clock,setClock]=useState(()=>({id,value:restore()}));
 const timer=clock.id===id?clock.value:restore();
 const [running,setRunning]=useState(false);
 useEffect(()=>{setRunning(false);setClock({id,value:restore()})},[id,duration]);
 useEffect(()=>{if(clock.id!==id)return;saved.current[id]=timer;try{localStorage.setItem(key,JSON.stringify(saved.current))}catch{}},[timer,id,clock]);
 useEffect(()=>{if(!running)return;last.current=Date.now();const interval=setInterval(()=>{const now=Date.now();const elapsed=Math.floor((now-last.current)/1000);if(elapsed>0){last.current+=elapsed*1000;setClock(c=>c.id===id?({...c,value:Math.max(0,c.value-elapsed)}):c)}},250);return()=>clearInterval(interval)},[running,id]);
 useEffect(()=>{if(timer===0)setRunning(false)},[timer]);
 const resetTimer=()=>{setRunning(false);setClock({id,value:duration})};
 const resetFor=(target,seconds)=>{saved.current[target]=seconds;setRunning(false);if(id===target)setClock({id,value:seconds})};
 const clearTimers=()=>{saved.current={};try{localStorage.removeItem(key)}catch{}setRunning(false);setClock({id:-1,value:180})};
 return {timer,running,setRunning,resetTimer,resetFor,clearTimers};
}
