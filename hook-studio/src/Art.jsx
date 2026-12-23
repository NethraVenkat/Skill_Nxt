import React from 'react';

export default function Art({name,className='',label}) {
 return <img className={`art-cutout art-${name} ${className}`}
  src={`/art/separated/${name}.webp`} alt={label||''}
  aria-label={label}
  aria-hidden={label?undefined:true}/>;
}
