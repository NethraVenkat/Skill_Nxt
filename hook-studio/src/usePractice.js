import {useEffect,useState} from 'react';
import {emptyPractice,practiceKey,practiceTracks,readPractice} from './practice';
export function usePractice(){
 const [state,setState]=useState(readPractice),[storageError,setStorageError]=useState(false);
 useEffect(()=>{try{localStorage.setItem(practiceKey,JSON.stringify(state))}catch{setStorageError(true)}},[state]);
 const track=practiceTracks[state.active],round=track?.rounds[state.index];
 const start=(active,index)=>setState(p=>({...p,active,index}));
 const stop=()=>setState(p=>({...p,active:null,index:0}));
 const toggle=(track,index,flag)=>setState(p=>({...p,checks:{...p.checks,[track]:p.checks[track].map((row,i)=>i===index?row.map((v,j)=>j===flag?!v:v):row)}}));
 const checkpoint=index=>setState(p=>({...p,checkpoints:p.checkpoints.map((v,i)=>i===index?!v:v)}));
 const clearTrack=track=>setState(p=>({...p,checks:{...p.checks,[track]:emptyPractice().checks[track]}}));
 return {state,track,round,storageError,start,stop,toggle,checkpoint,clearTrack,clear:()=>setState(emptyPractice())};
}
