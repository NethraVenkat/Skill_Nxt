import {storyObjects} from './storyObjects.js';

export const guides = [
 {id:'mira',name:'Mira',role:'Story explorer',skin:'#c58b64',hair:'#332728'},
 {id:'leo',name:'Leo',role:'Curiosity coach',skin:'#efc5a0',hair:'#74482c'},
 {id:'zuri',name:'Zuri',role:'Imagination guide',skin:'#795039',hair:'#241d26'},
 {id:'kai',name:'Kai',role:'Word inventor',skin:'#d9ae87',hair:'#252c39'},
 {id:'pip',name:'Pip',role:'Story hound',skin:'#bc835b',hair:'#70483b',pet:'dog'},
 {id:'olive',name:'Olive',role:'Question owl',skin:'#b79a74',hair:'#685148',pet:'owl'},
];
const example=(title,object,line,why,action,question,choices,answer)=>({title,object,line,why,action,question,choices,answer});
const newObjectTopics = Object.fromEntries(storyObjects.filter(({id}) => ['flashlight','teacup','key'].includes(id)).map(object => [object.id, [
 example(object.title,object.id,object.question,'A question invites the listener to imagine an answer.','Explore the object.','What kind of opening is this?',['Question','Sound effect'],0),
 example('Start with a sound',object.id,object.sound,'A sound puts the listener in the scene before explaining what happened.','Listen to the opening.','Which part helps you hear the scene?',['The object’s name','The sound at the beginning'],1),
 example('Make a bold claim',object.id,object.surprise,'A surprising claim makes the listener wonder how it could be true.','Discover its secret.','What could come next?',['A clue that supports the claim','A detail from a different story'],0),
 example('Give it a voice',object.id,object.voice,'Giving the object a voice makes it feel like a character.','Let the object speak.','Who is speaking?',['The narrator','The object'],1),
 example('Guess the speaker',object.id,object.clue,'A specific clue helps the listener picture the speaker before the reveal.','Look for the clue.','What makes this a mystery?',['It describes the speaker without naming it','It gives away the ending'],0),
]]));
export const topicExamples={
 ...newObjectTopics,
 bag:[
 example('A secret pocket','bag','What would you keep in a pocket nobody else could see?','A question lets listeners imagine their own secret.','Open the secret pocket.','Which word invites an answer?',['What','pocket'],0),
 example('The morning rush','bag','Zip! My schoolbag swallowed my homework again.','The sound starts the action before the explanation.','Zip the bag.','Which part is a sound?',['homework','Zip!'],1),
 example('A surprising claim','bag','My schoolbag is the busiest traveller in our family.','An unexpected claim makes us want evidence.','Send the bag on its journey.','What should come next?',['A reason for the claim','An unrelated fact'],0),
 example('One tiny detail','bag','A muddy paw print covered the note inside my bag.','A specific detail creates a mystery.','Inspect the pocket.','What makes the listener curious?',['The bag exists','Who left the paw print'],1),
 example('Start in the action','bag','I reached for my lunch, but something inside the bag reached back.','An unfinished action gives listeners a reason to keep listening.','Peek inside.','Should you reveal everything immediately?',['Yes','Keep a little mystery'],1)],
 animals:[
 example('Ask the dog','dog','If your dog could speak, what would you ask first?','A question invites a personal answer.','Help the dog ask a question.','What kind of hook is this?',['Question','Sound effect'],0),
 example('Breakfast visitor','crow','Tap, tap! A crow knocked on my window and ordered breakfast.','A sound helps listeners hear the scene.','Let the crow knock.','What starts this scene?',['A sound','A definition'],0),
 example('The neighbourhood detective','cat','Our cat knows every secret on the street.','A bold claim invites the audience to ask how.','Reveal a clue.','What could support this claim?',['A secret the cat discovered','A random number'],0),
 example('A new point of view','dog','I am a dog, and humans are terrible at fetching.','Changing the speaker makes a familiar activity surprising.','Let the dog take the lead.','Who is telling this story?',['A human','The dog'],1),
 example('The missing sandwich','cat','The cat looked at my empty plate. “We need to talk.”','Dialogue starts a scene and raises a question.','Ask the cat about lunch.','What does the listener wonder?',['What happened to lunch','How to spell plate'],0)],
 shoes:[
 example('Imagine the journey','shoe','Where would you go if your shoes could fly?','An open question lets each listener choose a destination.','Lift off.','Which invites imagination?',['Where would you go?','These are shoes.'],0),
 example('Rooftop landing','shoe','Whoosh! My trainers landed on the school roof.','Sound plus a clear place creates a scene.','Fly to the roof.','Why add the school roof?',['To make the scene specific','To finish the whole story'],0),
 example('The surprising race','shoe','My shoes reached school ten minutes before I did.','An impossible claim makes a playful fictional mystery.','Race the shoes.','Is this a real-world science claim?',['Yes','No, it is imaginative fiction'],1),
 example('Shoes with opinions','shoe','“No more puddles,” said my left shoe. “Today we fly.”','Dialogue gives an object personality.','Hear the shoes take off.','What gives the shoe personality?',['Its opinion','Its size alone'],0),
 example('A choice in midair','shoe','Above the playground, my shoes started pulling in opposite directions.','A problem makes listeners wonder what happens next.','Choose a flight path.','What is the problem?',['The shoes disagree','The story has a title'],0)],
 clock:[
 example('A backwards question','clock','What would happen if lunchtime came before breakfast?','A question explores the consequences of an unusual idea.','Turn back the hands.','What should your next sentence explore?',['A consequence','An unrelated animal'],0),
 example('Hear the difference','clock','Tock-tick! The classroom clock had forgotten how to go forwards.','Reversing a familiar sound signals that something changed.','Hear time reverse.','What makes this sound unusual?',['The reversed order','Its spelling length'],0),
 example('A bold discovery','clock','Our clock has stolen every Monday this month.','A surprising fictional claim creates curiosity.','Skip backwards.','What would listeners ask?',['How did it do that?','Is there a hook?'],0),
 example('Watch the evidence','clock','The minute hand slipped from twelve to eleven, then ten.','A visible detail shows the problem instead of naming it.','Watch the minute hand.','How do we know time is backwards?',['The hand moves backwards','The clock is round'],0),
 example('A real-world comparison','clock','A clock can show yesterday in a story, but real clocks only measure time.','Comparing fiction with reality keeps imaginative claims clear.','Compare the two directions.','Does turning a clock back reverse real time?',['Yes','No'],1)],
 moon:[
 example('Lunchbox landing','moon','Clunk! The moon landed in my lunchbox.','A sound brings an impossible fictional event to life.','Land the moon.','What is the hook?',['Sound effect','Question'],0),
 example('A place to hide','moon','Where would you hide the moon for one night?','A question invites creative possibilities.','Move the moon into hiding.','Does this need one fixed answer?',['No, explain your idea','Yes'],0),
 example('A difficult roommate','moon','The moon is the worst roommate I have ever had.','A bold claim makes us wonder what went wrong.','Look at the moonlit room.','What would make a useful next detail?',['It kept the bedroom bright','A shopping list'],0),
 example('A silver footprint','moon','A silver footprint glowed on my windowsill.','A small sensory clue builds mystery.','Light up the clue.','Which sense does glowing appeal to?',['Sight','Taste'],0),
 example('Fact into imagination','moon','The real Moon reflects sunlight. My story moon borrowed a torch.','Separating a fact from a playful invention avoids confusion.','Light the moon.','What lights the real Moon?',['Reflected sunlight','Its own torch'],0)],
 pencil:[
 example('The pencil asks','pencil','How would you feel if homework made you shorter?','A question helps the listener imagine the pencil’s perspective.','Sharpen the pencil.','Whose point of view is this?',['The pencil’s','The sharpener’s only'],0),
 example('The sixth sharpening','pencil','Whirr! “Wait! I am already shorter than your finger!”','Sound and dialogue create urgency.','Try one careful turn.','Which part is the sound?',['Whirr!','finger'],0),
 example('A brave little writer','pencil','This tiny pencil has written a thousand adventures.','A bold statement gives a small object importance.','Write an adventure.','What could support the claim?',['One adventure it wrote','Its price only'],0),
 example('An unfinished message','pencil','The pencil wrote one word by itself: RUN.','A tiny piece of action raises a big question.','Reveal the message.','What makes this mysterious?',['We do not know why','It tells the whole ending'],0),
 example('From desk to stage','pencil','I picked up my pencil for a spelling test. It asked for a holiday.','An everyday setting makes an unexpected voice funnier.','Give the pencil a break.','What is the everyday setting?',['A spelling test','A moon landing'],0)],
 umbrella:[
 example('Up into the clouds','umbrella','What would you do if your umbrella carried you into a cloud?','The question invites the listener to choose what happens.','Catch a gust.','Which part invites an answer?',['What would you do?','Into a cloud'],0),
 example('Rain on pause','umbrella','Pop! My umbrella opened, and every raindrop stopped in midair.','A single sound gives the opening a clear moment of action.','Open the umbrella.','Which word starts the action?',['Umbrella','Pop!'],1),
 example('Upside-down weather','umbrella','My umbrella only opens when the rain falls upward.','An impossible claim creates a question for the next line.','Look up at the rain.','What might the audience wonder?',['Why the rain falls upward','How to spell rain'],0),
 example('The umbrella speaks','umbrella','“Hold on tight!” said my umbrella. “The wind says we’re going somewhere new.”','Dialogue gives a familiar object a voice and a plan.','Let the umbrella speak.','Who speaks first?',['The wind','The umbrella'],1),
 example('A clue in the rain','umbrella','Each raindrop left a tiny, silver letter on my umbrella.','A specific detail invites the listener to work out the message.','Inspect the canopy.','What makes the listener curious?',['What the letters say','The fact that rain is wet'],0)],
 custom:[
 example('Invite your listener','star','What would change if your everyday object had a secret power?','Choose an object from your own topic, then ask an open question.','Spark a possibility.','Which is an open question?',['Where would you go?','Is it blue?'],0),
 example('Build a soundscape','star','Crash! Something extraordinary had arrived at our door.','Use a sound connected to the action in your own topic.','Start the action.','What should a sound connect to?',['The scene','An unrelated topic'],0),
 example('Surprise us','star','The smallest thing in my room has the biggest secret.','Make a surprising claim, then supply a relevant detail.','Reveal a spark.','What follows a strong claim?',['A relevant detail','Nothing related'],0),
 example('Let someone speak','star','“You found me,” whispered the voice inside the drawer.','Dialogue can start a story in the middle of a scene.','Meet the hidden speaker.','What is dialogue?',['A character’s words','A list of objects'],0),
 example('Freeze an important moment','star','My hand stopped just before I opened the mysterious parcel.','Pause at a choice and let the audience wonder.','Pause the scene.','Why pause here?',['To create curiosity','To explain the ending'],0)]
};
export function topicKey(step,topic){if(step===0||step===1)return 'bag';if(step===2)return 'animals';if(step===3)return 'moon';if(step===4)return 'pencil';return topic?.includes('animals')?'animals':topic?.includes('shoes')?'shoes':topic?.includes('clock')?'clock':'custom'}
export const defaultAppearance={guide:'mira',color:'#397d83',hair:'short',outfit:'explorer',accessory:'none'};
export const appearanceOptions = {
 hair: ['short','long','curly'],
 hairColor: ['', '#211b20', '#774635', '#bd8b51', '#45365d'],
 skin: ['', '#f0c5a5', '#d3a079', '#a97352', '#694530'],
 outfit: ['explorer','teacher','astronaut'],
 accessory: ['none','glasses','cap'],
 color: ['#397d83','#8164af','#c76b40','#397850'],
 animation: ['', 'wave', 'walk', 'think', 'celebrate'],
};

export function normalizeAppearance(value) {
 const profile = value && typeof value === 'object' ? value : {};
 const result = {guide: guides.some(guide => guide.id === profile.guide) ? profile.guide : defaultAppearance.guide};
 for (const [field, options] of Object.entries(appearanceOptions)) {
  if (options.includes(profile[field]) && profile[field] !== '') result[field] = profile[field];
  else if (field in defaultAppearance) result[field] = defaultAppearance[field];
 }
 return result;
}

export const topicGuides = {bag:'mira', animals:'pip', moon:'olive', pencil:'leo', shoes:'zuri', clock:'kai', umbrella:'zuri', flashlight:'kai', teacup:'mira', key:'olive', custom:'mira'};
export const emptyExampleProgress = {stage:0, choice:null, completed:false};

export function normalizeProgress(value) {
 if (!value || typeof value !== 'object') return {};
 const result = {};
 for (const [id, record] of Object.entries(value)) {
  const [learner, step, topic] = id.split(':');
  if (!['classroom','pair-a','pair-b'].includes(learner) || !/^[0-7]$/.test(step) || !Object.hasOwn(topicExamples, topic)) continue;
  if (!record || !Array.isArray(record.examples)) continue;
  const examples = topicExamples[topic].map((example, index) => {
   const saved = record.examples[index];
   const choice = Number.isInteger(saved?.choice) && saved.choice >= 0 && saved.choice < example.choices.length ? saved.choice : null;
   return {
    stage: [1,2].includes(saved?.stage) ? saved.stage : 0,
    choice,
    completed: saved?.completed === true || choice === example.answer,
   };
  });
  const index = Number.isInteger(record.index) && examples[record.index] ? record.index : 0;
  result[id] = {index, examples};
 }
 return result;
}

export function readLearningStorage(key, fallback) {
 try {
  return JSON.parse(localStorage.getItem(key)) ?? fallback;
 } catch {
  return fallback;
 }
}
