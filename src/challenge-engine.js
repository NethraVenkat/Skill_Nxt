export const missionNames = { movement: 'Mystery Movement', image: 'Decode an Image', sensor: 'Choose the Sensor' };
export const taskNames = {
  movement: ['Straight ahead', 'Make the turn', 'Diagnose the drift'],
  image: ['Match the shades', 'Reveal the symbol', 'Repair the transmission'],
  sensor: ['Detect a tilt', 'Read the evidence', 'Build a safety rule'],
};
export const TARGET_PIXELS = [0,0,128,0,0, 0,128,255,128,0, 128,255,255,255,128, 0,0,255,0,0, 0,0,255,0,0];
export const CORRUPTED_PIXELS = TARGET_PIXELS.map((v,i) => [7,12,22].includes(i) ? 0 : v);
export const DEFAULT_STEPS = [{kind:'forward',duration:2}];
export const VERIFIED_DOCK_ROUTE = [
  {kind:'left',duration:1},
  {kind:'forward',duration:4},
  {kind:'right',duration:1},
  {kind:'forward',duration:8},
];
export const STEP_NAMES = { forward:'Forward', reverse:'Reverse', left:'Turn left', right:'Turn right', stop:'Stop' };
export function tiltReadings(angle) {
  const a=angle*Math.PI/180;
  return [Math.round(Math.sin(a)*1000), 0, Math.round(-Math.cos(a)*1000)];
}
export function safetyCases(threshold) {
  return [0,12,20,35,45].map(angle => ({angle,stopped:angle>threshold,expected:angle>=35}));
}
export function simulateMovement({task=0,steps=DEFAULT_STEPS,left=100,right=100}) {
  const dock=task===1 ? {x:9,y:5} : {x:9,y:1};
  const obstacle=task===1 ? {x:4.55,y:1.1,w:1.4,h:1} : {x:4.5,y:3,w:1.2,h:1.1};
  let x=1,y=1,heading=0,elapsed=0,collision=false,boundary=false;
  const points=[{x,y,heading,time:0}], radius=.28;
  outer: for (const step of steps) {
    const duration=Math.max(.25,Math.min(10,Number(step.duration)||.25));
    const count=Math.ceil(duration/.025),dt=duration/count;
    for(let i=0;i<count;i++) {
      let l=0,r=0;
      if(step.kind==='forward') l=r=1;
      if(step.kind==='reverse') l=r=-1;
      if(step.kind==='left'){l=-1;r=1;}
      if(step.kind==='right'){l=1;r=-1;}
      l*=left/100*(task===2?.65:1); r*=right/100;
      const speed=(l+r)/2,omega=(r-l)/(4/Math.PI);
      const middle=heading+omega*dt/2;
      x+=speed*Math.cos(middle)*dt;y+=speed*Math.sin(middle)*dt;heading+=omega*dt;elapsed+=dt;
      const closestX=Math.max(obstacle.x,Math.min(x,obstacle.x+obstacle.w));
      const closestY=Math.max(obstacle.y,Math.min(y,obstacle.y+obstacle.h));
      collision=Math.hypot(x-closestX,y-closestY)<radius;
      boundary=x<radius||x>10-radius||y<radius||y>6-radius;
      if(i%3===0||i===count-1||collision||boundary)points.push({x,y,heading,time:elapsed});
      if(collision||boundary) break outer;
    }
  }
  const distance=Math.hypot(x-dock.x,y-dock.y);
  const facing=Math.abs(Math.atan2(Math.sin(heading),Math.cos(heading)))<Math.PI/6;
  const success=!collision&&!boundary&&distance<.5&&facing;
  const outcome=collision?'Obstacle hit':boundary?'Boundary reached':success?'Dock reached':distance<.5?'Align with the dock':'Stopped short of the dock';
  return {points,dock,obstacle,success,outcome,distance,elapsed,left,right,steps,task};
}
export function completedTasks(record) { return Object.values(record?.tasks??{}).filter(t=>t.complete).length; }

// Shared assessment logic is used by the page and the automated mission checks.
export function evaluateChallenge(mission,task,settings) {
  if(mission==='movement') {
    if(!settings.prediction)return {error:'Choose your prediction before testing.'};
    if(!settings.steps?.length||settings.steps.length>5||settings.steps.some(step=>!Object.hasOwn(STEP_NAMES,step.kind)||!Number.isFinite(Number(step.duration))||Number(step.duration)<.25||Number(step.duration)>10))return {error:'Set each step duration between 0.25 and 10 seconds, using up to five steps.'};
    const simulation=simulateMovement({...settings,task});
    return {success:simulation.success,outcome:simulation.outcome,prediction:settings.prediction,summary:`Left ${settings.left}%, right ${settings.right}%. ${settings.steps.map(step=>`${STEP_NAMES[step.kind]} ${step.duration}s`).join(' · ')}`,simulation};
  }
  if(mission==='image') {
    if(task===0) {
      const shades=settings.shades??[];
      if(shades.length!==3||shades.some(value=>value===''))return {error:'Choose a value for every shade before testing.'};
      const correct=shades.filter((value,i)=>Number(value)===[0,128,255][i]).length;
      return {success:correct===3,outcome:`${correct} of 3 shades matched`,prediction:'Match brightness values to shades',summary:shades.map((value,i)=>`${['Black','Middle gray','White'][i]}: ${value}`).join(' · ')};
    }
    if(!settings.pixelPrediction?.trim())return {error:'Record what you expect the image to show before testing.'};
    const pixels=settings.pixels??[];
    const correct=pixels.filter((value,i)=>value===TARGET_PIXELS[i]).length;
    return {success:pixels.length===25&&correct===25,outcome:`${correct} of 25 pixels match`,prediction:settings.pixelPrediction,summary:task===2?'Repaired transmission':'Reconstructed image',pixels:[...pixels]};
  }
  if(mission==='sensor') {
    if(task===0) {
      if(!settings.sensor)return {error:'Choose a component before testing.'};
      return {success:settings.sensor==='Accelerometer',outcome:settings.sensor==='Accelerometer'?'Tilt detector identified':'Choose a component that measures acceleration',prediction:settings.sensor,summary:settings.sensor==='Accelerometer'?'Gravity changes direction relative to the sensor axes.':'A battery supplies energy; a motor produces movement; a camera captures light.'};
    }
    if(task===1)return {success:settings.axis==='X and Z'&&Math.abs(settings.angle)>=10,outcome:Math.abs(settings.angle)<10?'Tilt the board at least 10°':settings.axis==='X and Z'?'Changing axes identified':'Compare X and Z with the flat baseline',prediction:settings.axis||'No axes selected',summary:`At ${settings.angle}°: ${tiltReadings(settings.angle).join(', ')} mg (X, Y, Z).`};
    const cases=safetyCases(settings.threshold);
    return {success:cases.every(c=>c.stopped===c.expected),outcome:`${cases.filter(c=>c.stopped===c.expected).length} of 5 ramp cases passed`,prediction:`Stop above ${settings.threshold}°`,summary:'Keep moving at 0°, 12° and 20°. Stop at 35° and 45°.',cases};
  }
  return {error:'Choose a mission before testing.'};
}
