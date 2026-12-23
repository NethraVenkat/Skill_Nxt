import React from 'react';
import Art from './Art';
const positions={bag:'0% 0%',dog:'50% 0%',crow:'100% 0%',cat:'0% 100%',moon:'50% 100%',pencil:'100% 100%',shoe:'0% 0%',clock:'50% 0%',star:'100% 0%'};
export default function StorySprite({name,className='',label}){
 if(['bag','moon','pencil','dog','crow','cat'].includes(name)){
  return <Art name={name} className={`story-sprite separated-sprite ${className}`} label={label}/>;
 }
 return <div className={`story-sprite sprite-${name} ${className}`} style={{backgroundPosition:positions[name]}} role={label?'img':undefined} aria-label={label} aria-hidden={label?undefined:true}/>;
}
