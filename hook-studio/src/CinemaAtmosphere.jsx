import React from 'react';
export default function CinemaAtmosphere(){
 return <div className="cinema-atmosphere" aria-hidden="true"><div className="ambient-light light-gold"/><div className="ambient-light light-teal"/><div className="cinema-grid"/>{Array.from({length:14},(_,i)=><i className="story-dust" key={i} style={{'--dust-x':`${(i*37+9)%100}%`,'--dust-y':`${(i*23+7)%100}%`,'--dust-delay':`${-i*1.7}s`,'--dust-size':`${i%3+2}px`}}/>)}</div>
}
