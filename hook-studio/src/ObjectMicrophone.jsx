import React, {useEffect, useId, useRef, useState} from 'react';
import {Keyboard, Mic, Square, Volume2} from 'lucide-react';
import './object-microphone.css';

const lineLimit = 500;
const noSpeech = 'I didn’t hear a line. Try the mic again or type your line.';
let activeSession = null;

function englishVoice(speech) {
 const english = speech.getVoices().filter(voice => /^en(?:[-_]|$)/i.test(voice.lang));
 return english.find(voice => /Google US English|Microsoft (Aria|Jenny) Online/i.test(voice.name))
  ?? english.find(voice => voice.lang === 'en-US' && voice.default)
  ?? english.find(voice => voice.lang === 'en-US')
  ?? english[0];
}

const errors = {
 'not-allowed': 'Allow microphone access or type your line below.',
 'service-not-allowed': 'Speech recognition is blocked. You can type your line below.',
 'audio-capture': 'No microphone was detected. You can type your line below.',
 'no-speech': noSpeech,
 network: 'Speech recognition lost its connection. You can type your line below.',
};

export default function ObjectMicrophone({name, className = ''}) {
 const [mode, setMode] = useState('idle');
 const [message, setMessage] = useState('');
 const [line, setLine] = useState('');
 const [showEditor, setShowEditor] = useState(false);
 const editorId = useId();
 const current = useRef(null);

 useEffect(() => {
  setMode('idle');
  setMessage('');
  setLine('');
  setShowEditor(false);
  return () => current.current?.cancel();
 }, [name]);

 function release(session) {
  current.current = null;
  if (activeSession === session) activeSession = null;
 }

 function finish(session, notice = '') {
  if (current.current !== session) return;
  release(session);
  setMode('idle');
  setMessage(notice);
 }

 function beginSession() {
  activeSession?.cancel(true);
  const speech = window.speechSynthesis;
  speech?.cancel();
  const session = {
   recognition: null,
   utterance: null,
   cancel(update = false) {
    if (current.current !== session) return;
    release(session);
    try {
     if (session.recognition) session.recognition.abort();
     if (session.utterance) speech?.cancel();
    } catch {
     // A browser can end recognition just before a cancellation reaches it.
    } finally {
     if (update) {
      setMode('idle');
      setMessage('');
     }
    }
   },
  };
  current.current = session;
  activeSession = session;
  return session;
 }

 function speakLine(session, text) {
  if (current.current !== session) return;
  const speech = window.speechSynthesis;
  if (!speech || typeof window.SpeechSynthesisUtterance !== 'function') {
   finish(session, 'This browser cannot play the character voice.');
   return;
  }

  const utterance = new window.SpeechSynthesisUtterance(text);
  const voice = englishVoice(speech);
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang ?? 'en-US';
  utterance.rate = 0.93;
  utterance.pitch = 1;
  utterance.onend = () => finish(session);
  utterance.onerror = () => finish(session, 'The browser couldn’t play the voice. Try again.');
  session.utterance = utterance;
  setMode('speaking');
  setMessage('Repeating your line…');
  try { speech.speak(utterance); }
  catch { finish(session, 'The browser couldn’t play the voice. Try again.'); }
 }

 function toggleMicrophone() {
  if (current.current) {
   current.current.cancel(true);
   return;
  }

  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
   setMessage('Speech recognition isn’t available here. Type a line for the object to say.');
   setShowEditor(true);
   return;
  }

  const session = beginSession();
  const recognition = new Recognition();
  session.recognition = recognition;
  recognition.lang = 'en-US';
  recognition.interimResults = true;
  recognition.continuous = false;
  let latest = '';

  recognition.onresult = event => {
   if (current.current !== session) return;
   const results = Array.from(event.results);
   latest = results.map(result => result[0]?.transcript ?? '').join(' ').trim().slice(0, lineLimit);
   if (results.length && results.every(result => result.isFinal)) recognition.stop();
  };
  recognition.onerror = event => {
   if (current.current !== session) return;
   setShowEditor(true);
   finish(session, errors[event.error] ?? 'I couldn’t recognize that line. Try the mic again or type it.');
  };
  recognition.onend = () => {
   if (current.current !== session) return;
   session.recognition = null;
   setShowEditor(true);
   if (!latest) {
    finish(session, noSpeech);
    return;
   }
   setLine(latest);
   // Start playback once the microphone has closed, so it can't capture its own voice.
   speakLine(session, latest);
  };

  setMode('listening');
  setMessage('Listening… say a short line.');
  try { recognition.start(); }
  catch {
   setShowEditor(true);
   finish(session, 'The microphone couldn’t start. You can type your line below.');
  }
 }

 function playTypedLine(event) {
  event.preventDefault();
  const text = line.trim();
  if (text) speakLine(beginSession(), text);
 }

 const label = mode === 'idle' ? 'Talk to ' + name : mode === 'listening' ? 'Cancel listening' : 'Stop speaking';

 return <div className={'object-mic ' + className} data-mode={mode}>
  <button type="button" onClick={toggleMicrophone} aria-label={label} title={label} aria-pressed={mode !== 'idle'}>
   {mode === 'listening' ? <Square size={15} fill="currentColor"/> : mode === 'speaking' ? <Volume2 size={19}/> : <Mic size={19}/>}
  </button>
  <button className="object-mic-type" type="button" onClick={() => setShowEditor(open => !open)}
   aria-label={'Type a line for ' + name} aria-controls={editorId} aria-expanded={showEditor} title="Type or edit a line">
   <Keyboard size={15}/>
  </button>
  {showEditor ? <form className="object-mic-editor" id={editorId} onSubmit={playTypedLine}>
   <label htmlFor={editorId + '-line'}>Line for {name}</label>
   <textarea id={editorId + '-line'} value={line} onChange={event => setLine(event.target.value)}
    maxLength={lineLimit} rows={2} placeholder="Type a line to hear it aloud…"/>
   <button type="submit" disabled={!line.trim() || mode !== 'idle'}><Volume2 size={15}/> Say this line</button>
   <span className="object-mic-editor-status" role="status">{message}</span>
  </form> : <span className="object-mic-message" role="status">{message}</span>}
 </div>;
}
