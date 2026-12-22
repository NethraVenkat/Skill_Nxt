import { useCallback, useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from './motion';

/* Scenes advance only through explicit Next or activity actions. */

function useSceneDirector(script, { start } = {}) {
  const reduced = useReducedMotion();
  const indexOf = useCallback(id => {
    const i = script.findIndex(b => b.id === id);
    if (i < 0) throw new Error('SceneDirector: unknown beat "' + id + '"');
    return i;
  }, [script]);

  const [st, setSt] = useState(() => ({ i: start ? indexOf(start) : 0, playing: true, epoch: 0 }));
  const beat = script[st.i];
  const pause = useCallback(() => {
    setSt(s => { if (!s.playing) return s; return { ...s, playing: false }; });
  }, []);
  const play = useCallback(() => setSt(s => (s.playing ? s : { ...s, playing: true })), []);
  const toggle = useCallback(() => setSt(s => { return { ...s, playing: !s.playing }; }), []);
  const goTo = useCallback(id => {
    setSt(s => ({ i: indexOf(id), playing: true, epoch: s.epoch + 1 }));
  }, [indexOf]);
  const next = useCallback(() => {
    setSt(s => ({ ...s, i: Math.min(s.i + 1, script.length - 1), epoch: s.epoch + 1 }));
  }, [script.length]);
  const reset = useCallback(id => goTo(id || script[0].id), [goTo, script]);

  /* at('x') → current beat is x or later; handy for "stays visible from here on" */
  const at = useCallback(id => st.i >= indexOf(id), [st.i, indexOf]);
  const between = useCallback((a, b) => st.i >= indexOf(a) && st.i <= indexOf(b), [st.i, indexOf]);

  /* dev-only: count live directors so lifecycle QA can prove there is one */
  useEffect(() => {
    if (!import.meta.env.DEV) return undefined;
    window.__mqDirectorCount = (window.__mqDirectorCount || 0) + 1;
    return () => { window.__mqDirectorCount -= 1; };
  }, []);

  return useMemo(() => ({
    beat: beat.id, kind: beat.kind, index: st.i, epoch: st.epoch, playing: st.playing, reduced,
    canNext: !beat.hold && st.i < script.length - 1,
    play, pause, toggle, goTo, next, reset, at, between,
  }), [beat.id, beat.kind, beat.hold, script.length, st.i, st.epoch, st.playing, reduced, play, pause, toggle, goTo, next, reset, at, between]);
}

export { useSceneDirector };
