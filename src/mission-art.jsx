import React,{useId} from 'react';
import artwork from '../art/mission-control-reference.png?inline';

// Reuse the approved illustration itself, with SVG clipping rather than approximating its artwork.
const sprites={
  rover:{box:'387 595 107 88',polygon:'430,598 463,605 477,617 481,633 490,642 492,656 485,669 473,678 460,681 438,675 413,670 396,660 389,649 391,633 398,622 400,611 414,604'},
  crate:{box:'668 517 105 123',polygon:'670,519 770,519 771,636 669,637'},
  dock:{box:'892 459 118 73',polygon:'916,462 985,462 990,485 1001,488 1007,518 999,528 900,528 893,519 897,488 912,485'},
  brand:{box:'21 15 59 61',polygon:'21,15 80,15 80,76 21,76'},
};
export function ReferenceSprite({name,...props}){
  const id=useId().replace(/:/g,''),sprite=sprites[name];
  return <svg {...props} viewBox={sprite.box} aria-hidden="true"><defs><clipPath id={id}><polygon points={sprite.polygon}/></clipPath></defs><image href={artwork} x="0" y="0" width="1536" height="1024" clipPath={`url(#${id})`}/></svg>;
}
const paths={
  overview:<><path d="m3 11 9-8 9 8M6 10v11h5v-7h3v7h5V10"/></>,
  curriculum:<><path d="M12 5c-3-2-7-2-10-1v16c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 1v16"/></>,
  how:<><path d="m9 3 1-2h4l1 2 3 2 2 1 2 4-2 2v3l1 2-3 3-2-1-3 1-2 2-4-1v-3l-3-2H2v-4l2-1 1-3-1-2 3-3Z"/><circle cx="12" cy="12" r="4"/></>,
  parts:<><path d="m12 2 9 5v10l-9 5-9-5V7Zm0 10 9-5M12 12 3 7m9 5v10"/></>,
  theater:<><path d="M1 12h5l3-9 5 18 4-9h5"/></>,
  gallery:<><rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 19 6-7 4 4 3-5 6 7"/></>,
  lab:<><path d="M8 2h8M10 2v7L3 21h18L14 9V2M7 15h10"/></>,
  roboforge:<><path d="m14 3-4 5 3 4 5-1 3-5a7 7 0 0 1-8 10l-7 6-4-4 7-7A7 7 0 0 1 14 3Z"/></>,
  challenges:<><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 0v6m0 12v6M0 12h6m12 0h6"/></>,
  progress:<><path d="M3 21V11h4v10m3 0V3h4v18m3 0V7h4v14"/></>,
  notebook:<><rect x="4" y="2" width="17" height="20" rx="2"/><path d="M1 6h6M1 11h6M1 16h6m3-10h8m-8 4h8m-8 4h5"/></>,
  goal:<><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><path d="m12 12 9-10m-5 0h5v5"/></>,
  rules:<><rect x="4" y="3" width="16" height="19" rx="2"/><path d="M8 7h8M8 11h8M8 15h5M1 7h3M1 12h3M1 17h3"/></>,
  success:<><circle cx="12" cy="12" r="10"/><path d="m6 12 4 4 8-8"/></>,
  replay:<path d="m7 3 14 9-14 9Z"/>,
  reset:<><path d="M4 8a9 9 0 1 1-1 7M4 2v6h6"/></>,
  compare:<><path d="M12 3v19M8 22h8M3 7h18M6 7l-4 8h8L6 7Zm12 0-4 8h8l-4-8Z"/></>,
  info:<><circle cx="12" cy="12" r="10"/><path d="M12 11v7M12 6v2"/></>,
};
export function MissionIcon({name,size=24,...props}){return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]??paths.challenges}</svg>;}
