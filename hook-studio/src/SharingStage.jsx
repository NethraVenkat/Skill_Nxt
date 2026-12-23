import React,{useEffect,useRef,useState} from 'react';
import {X,Sparkles} from 'lucide-react';
import {trapDialogTab} from './dialogFocus';
export default function SharingStage({hook,topic,onClose}){
 const [curious,setCurious]=useState(false),closeRef=useRef(null),dialogRef=useRef(null),onCloseRef=useRef(onClose);onCloseRef.current=onClose;
 useEffect(()=>{const dialog=dialogRef.current,previous=document.activeElement,overflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';closeRef.current?.focus();return()=>{dialog.close();document.body.style.overflow=overflow;previous?.focus()}},[]);
 useEffect(()=>{if(curious)closeRef.current?.focus()},[curious]);
 return <dialog ref={dialogRef} className="sharing-stage" aria-labelledby="share-title" onKeyDown={trapDialogTab} onCancel={e=>{e.preventDefault();onCloseRef.current()}}><button className="stage-close" ref={closeRef} onClick={onClose} aria-label="Close sharing stage"><X size={22}/></button><div className="spotlight" aria-hidden="true"/><div className="stage-stars" aria-hidden="true">✦ <span>✧</span> ✦</div><div className="stage-copy"><span className="stage-eyebrow"><Sparkles size={16}/> YOUR WORDS. YOUR MOMENT.</span><h2 id="share-title">{topic}</h2><blockquote>“{hook}”</blockquote><div className="stage-rule"/><p className="stage-guidance">Read your starred opening. Leave what happens next a mystery.</p>{curious?<div className="curiosity-reveal" role="status">What are you curious about now?</div>:<button className="stage-listener" onClick={()=>setCurious(true)}>A question for the listener</button>}</div><span className="stage-footnote">CRAFTING CREATIVE HOOKS · LEAVE US CURIOUS</span></dialog>
}
