import {openingText} from './opening.js';

export const storyObjects = [
 {
  id: 'bag',
  name: 'Schoolbag',
  speaker: 'a schoolbag',
  art: 'bag.webp',
  clue: openingText,
  title: 'A secret pocket',
  ordinary: 'Today I’m going to talk about my schoolbag.',
  question: 'What would you hide in a pocket nobody else could see?',
  sound: 'Zip! Something inside my schoolbag whispered, “Let me out.”',
  surprise: 'My schoolbag has been keeping a secret since Monday.',
  voice: 'Psst! I’ve been keeping a tiny map safe in here!',
 },
 {
  id: 'pencil',
  name: 'Pencil',
  speaker: 'a pencil',
  art: 'story-pencil.png',
  clue: 'I leave a grey trail behind me. When I make a mistake, I turn upside down.',
  title: 'The last word',
  ordinary: 'I used a pencil to write my name.',
  question: 'How would you feel if you got shorter every time someone did homework?',
  sound: 'Scritch, scratch! My pencil wrote a word I hadn’t thought of.',
  surprise: 'My pencil can write tomorrow’s news.',
  voice: 'Wait! I’m already shorter than your little finger!',
 },
 {
  id: 'umbrella',
  name: 'Umbrella',
  speaker: 'an umbrella',
  art: 'story-umbrella.png',
  clue: 'I open wide when it rains. My head gets soaked so yours stays dry.',
  title: 'The upside-down storm',
  ordinary: 'I took my umbrella outside in the rain.',
  question: 'What would you do if your umbrella opened and carried you into a cloud?',
  sound: 'Pop! My umbrella opened, and every raindrop stopped in midair.',
  surprise: 'My umbrella only opens when the rain falls upward.',
  voice: 'Hold on tight! The wind says we’re going somewhere new.',
 },
 {
  id: 'clock',
  name: 'Alarm clock',
  speaker: 'an alarm clock',
  art: 'story-alarm-clock.png',
  clue: 'I have hands but no fingers, and I ring when it is time to wake up.',
  title: 'Five minutes backward',
  ordinary: 'My alarm clock rang at seven.',
  question: 'What would you do with five minutes you could live twice?',
  sound: 'Ring-ring! My alarm clock rang, then began counting backward.',
  surprise: 'My alarm clock wakes me five minutes before every surprise.',
  voice: 'Wake up! I just heard yesterday knocking at the door.',
 },
 {
  id: 'flashlight',
  name: 'Flashlight',
  speaker: 'a flashlight',
  art: 'story-flashlight.png',
  clue: 'I fit in your hand. When you press my switch, I send a bright beam into the dark.',
  title: 'A beam in the dark',
  ordinary: 'I took a flashlight into the attic.',
  question: 'What if your flashlight could show things that had vanished years ago?',
  sound: 'Click! My flashlight lit up a staircase that wasn’t there a moment ago.',
  surprise: 'My flashlight can shine through time.',
  voice: 'Point me at that wall. I think it’s hiding a doorway!',
 },
 {
  id: 'teacup',
  name: 'Teacup',
  speaker: 'a teacup',
  art: 'story-teacup.png',
  clue: 'You can hold me by one little ear. On cold mornings, steam curls up from inside me.',
  title: 'A storm in a teacup',
  ordinary: 'I poured tea into my favourite cup.',
  question: 'What would you do if a tiny ship sailed out of your teacup?',
  sound: 'Clink! The teacup rattled as thunder rolled under its rim.',
  surprise: 'There’s a whole ocean in my teacup.',
  voice: 'Careful with that spoon! You’re making waves for the sailors.',
 },
 {
  id: 'key',
  name: 'Key',
  speaker: 'a key',
  art: 'story-key.png',
  clue: 'I’m small enough to fit in a pocket. I have teeth, but I only bite into a lock.',
  title: 'The door that wasn’t there',
  ordinary: 'I found an old key in a drawer.',
  question: 'Which door would you open if your key could unlock anywhere?',
  sound: 'Click! I turned the key, and a door opened right in the middle of the garden.',
  surprise: 'My key unlocks doors that haven’t been built yet.',
  voice: 'Try me on the smallest lock. That’s where the biggest secret is.',
 },
];

export function nextObjectIndex(index) {
 return (index + 1) % storyObjects.length;
}

export function objectArt(object) {
 return '/art/separated/' + object.art;
}

export function objectStudioLine(object, step) {
 if (step === 4) return object.voice;
 if (step === 3 || step === 6) return object.question;
 if (step === 5) return object.sound;
 return object.surprise;
}
