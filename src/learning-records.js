import {missionNames,taskNames} from './challenge-engine.js';

export function learningSummary(chapters,completed,attempts,readings,notes,prediction){
  const finished=new Set(completed);
  const lessons=chapters.filter(([id])=>finished.has(id)).length;
  const missions=Object.keys(missionNames).map(id=>{
    const record=attempts[id]??{};
    const done=taskNames[id].filter((_,index)=>record.tasks?.[index]?.complete).length;
    const next=taskNames[id].findIndex((_,index)=>!record.tasks?.[index]?.complete);
    return {id,name:missionNames[id],done,solved:Boolean(record.solved||done===3),next:next<0?0:next};
  });
  return {lessons,totalLessons:chapters.length,percent:chapters.length?Math.round(lessons/chapters.length*100):0,missions,
    solved:missions.filter(m=>m.solved).length,tasks:missions.reduce((sum,m)=>sum+m.done,0),readings:readings.length,
    evidence:Object.values(notes.challengeEvidence??{}).length,predicted:Boolean(prediction?.trim()),
    nextLesson:chapters.find(([id])=>!finished.has(id))?.[0]??chapters[0]?.[0]};
}

export function compareReadings(first,second){
  if(![first,second].every(record=>Array.isArray(record?.values)&&record.values.length===3&&record.values.every(Number.isFinite)))return null;
  const axes=['X','Y','Z'].map((axis,index)=>({axis,first:first.values[index],second:second.values[index],delta:second.values[index]-first.values[index]}));
  const maximum=Math.max(...axes.map(item=>Math.abs(item.delta)));
  return {axes,maximum,largest:axes.filter(item=>Math.abs(item.delta)===maximum).map(item=>item.axis)};
}

export function csvReadings(readings){
  const cell=value=>'"'+String(value??'').replaceAll('"','""')+'"';
  return [['Movement','Source','X (mg)','Y (mg)','Z (mg)'],...readings.map(record=>[record.motion,record.source,...record.values])].map(row=>row.map(cell).join(',')).join('\r\n');
}
