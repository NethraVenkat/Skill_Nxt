import React from 'react';
import Art from './Art';
export default function AnimalArt({type}){return <Art name={['dog','crow','cat'][type]} className={`animal-art animal-${type}`}/>}
