import React, { useState } from 'react';

const parts = [
  {id:'camera', name:'Camera', image:'part-camera', description:'Captures light as a grid of pixel values.', connection:'Picture data travels from the camera to the controller.', link:'#playground/picture', x:22,y:34},
  {id:'controller', name:'Controller', image:'part-controller', description:'Reads sensors, runs instructions and sends commands to the motors.', connection:'The controller sits between the sensors and the actuators.', link:'#how', x:16,y:55},
  {id:'accelerometer', name:'Accelerometer', image:'chip', description:'Measures acceleration along X, Y and Z. Gravity affects the readings even while Robo is still.', connection:'The controller reads all three axes to detect movement and tilt.', link:'#lab', x:78,y:34},
  {id:'battery', name:'Battery', image:'part-battery', description:'Supplies electrical energy to the controller, sensors and motors.', connection:'The power circuit feeds the controller and the motor driver.', link:'#how', x:84,y:55},
  {id:'motor', name:'Motor', image:'part-motor', description:'Turns electrical energy into rotation at the drive shaft.', connection:'The motor driver sets the direction and speed. The shaft turns the drive sprocket.', link:'#how', x:16,y:77},
  {id:'track', name:'Track', image:'part-track', description:'Transfers the motor’s rotation to the ground so Robo can move.', connection:'Each track is driven by its own motor. Different track speeds turn Robo.', link:'#gallery/rover', x:83,y:79},
];

function Slider({ name, value, onChange, limit = 100 }) {
  return <label className="range-field">{name}<input type="range" min={-limit} max={limit} value={value} onChange={event=>onChange(+event.target.value)} /><output>{value}</output></label>;
}

function PartDemo({ id, PixelPicture }) {
  const [enabled,setEnabled]=useState(false);
  const [left,setLeft]=useState(40);
  const [right,setRight]=useState(40);
  return <section className="part-demo"><h3>Try it here</h3>
    {id === 'camera' && <><button type="button" className="secondary" aria-pressed={enabled} onClick={()=>setEnabled(!enabled)}>Show pixels</button><PixelPicture zoom={enabled ? 12 : 1} /></>}
    {id === 'controller' && <><Slider name="Sensor input" value={left} onChange={setLeft} /><p>Rule: drive forward at 50 or above. Command: <strong>{left >= 50 ? 'Drive forward' : 'Stop'}</strong></p></>}
    {id === 'accelerometer' && <><Slider name="Tilt (degrees)" value={left} onChange={setLeft} limit={85} /><p>X <strong>{Math.round(1000 * Math.sin(left * Math.PI / 180))}</strong> · Y <strong>0</strong> · Z <strong>{Math.round(-1000 * Math.cos(left * Math.PI / 180))}</strong> mg (simulated)</p></>}
    {id === 'battery' && <><button className="secondary" type="button" onClick={()=>setEnabled(!enabled)} aria-pressed={enabled}>Power circuit</button><p>Controller: <strong>{enabled ? 'powered' : 'off'}</strong> · Motor driver: <strong>{enabled ? 'powered' : 'off'}</strong></p></>}
    {id === 'motor' && <><Slider name="Motor speed (%)" value={left} onChange={setLeft} /><div className="motor-demo" aria-hidden="true" style={{animationDuration:(1200 / Math.max(Math.abs(left),1)) * 40 + 'ms',animationDirection:left < 0 ? 'reverse' : 'normal',animationPlayState:left === 0 ? 'paused' : 'running'}}>✦</div><p>{left === 0 ? 'Stopped' : left < 0 ? 'Reverse' : 'Forward'}</p></>}
    {id === 'track' && <><Slider name="Left track (%)" value={left} onChange={setLeft} /><Slider name="Right track (%)" value={right} onChange={setRight} /><p>Robo: <strong>{left === right ? left === 0 ? 'stopped' : left > 0 ? 'straight forward' : 'straight backward' : left > right ? 'turning right' : 'turning left'}</strong></p></>}
  </section>;
}

export function RobotParts({ detail, Art, PixelPicture }) {
  const [assembled,setAssembled]=useState(false);
  const index=Math.max(0, parts.findIndex(part=>part.id === (detail ?? 'accelerometer')));
  const part=parts[index];
  return <div className="parts-workspace">
    <section className="inspection-stage">
      <div className="inspection-tools" role="group" aria-label="Robot view">
        <button className="secondary" aria-pressed={!assembled} onClick={()=>setAssembled(false)}>Exploded</button>
        <button className="secondary" aria-pressed={assembled} onClick={()=>setAssembled(true)}>Assembled</button>
        <a className="secondary" href="#parts/accelerometer" onClick={()=>setAssembled(false)}>Reset view</a>
      </div>
      <div className="inspection-map" style={{'--art-ratio': assembled ? 982 / 291 : 1448 / 1086}}>
      <Art name={assembled ? 'overview' : 'parts-stage'} alt={assembled ? 'Assembled Robo on the workshop bench' : 'Robo with its six components arranged around its chassis'} />
      {!assembled && parts.map(({id,name,x,y})=>
        <a className="part-marker" key={id} href={'#parts/'+id} style={{'--part-x':x/100,'--part-y':y/100}} aria-current={part.id === id ? 'true' : undefined}><span aria-hidden="true">+</span>{name}</a>)}</div>
    </section>
    <section className="instrument part-inspector">
      <nav className="part-tabs" aria-label="Parts">{parts.map(({id,name})=><a key={id} href={'#parts/'+id} aria-current={id === part.id ? 'page' : undefined}>{name}</a>)}</nav>
      <div className="part-summary">
        <h2>{part.name}</h2><Art key={part.id} name={part.image} alt={part.name + ' close-up'} />
        <p>{part.description}</p><p>{part.connection}</p>
      </div>
      <div className="part-actions">
        <PartDemo key={part.id} id={part.id} PixelPicture={PixelPicture} />
        <a className="primary" href={part.link}>Open related activity →</a>
        <div className="controls part-nav"><a className="secondary" href={'#parts/'+parts[(index+parts.length-1)%parts.length].id}>← Previous part</a><a className="secondary" href={'#parts/'+parts[(index+1)%parts.length].id}>Next part →</a></div>
      </div>
    </section>
  </div>;
}
