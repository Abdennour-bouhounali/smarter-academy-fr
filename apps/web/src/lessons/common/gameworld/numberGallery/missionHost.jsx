/**
 * « LA HALTE S’OUVRE » (owner, 2026-12-03: « use A and Some from C ») — the host the gallery's engine mounts when a
 * stop's step carries `machine.mission = { stops, id }` (opt-in: only a lesson's content asks for it; `engine.js ›
 * openMission`, loaded on demand). It puts « L’atelier des machines » itself (`lessonlab/workbench/tools/
 * MachineAtelier.jsx`, prop `mission`) on the stage and gives it:
 *   the MEMORY of the lesson's run (`memory.state`, owned by the engine: from stop to stop he finds his table, his
 *   machine, his screens; never saved — the free lab still opens empty);
 *   the lab's SOUND layer (`benchSounds.js` + `LabSound`), the one every atelier is heard through — no second system;
 *   `solve()` for « Démo ▸ », and `onDone(miss)` when the key is sealed.
 */
import { Component, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MachineAtelier } from '../../lessonlab/workbench/tools/MachineAtelier';
import { enter, stopOf, stopsOf } from '../../lessonlab/workbench/machineMission';
import { useBenchSounds } from '../../lessonlab/workbench/benchSounds';
import { LabSound } from '../../lessonlab/sound';
import './mission.css';

function MissionHost({ stop, memory, soundOn, onDone, api }) {
  const [w, setW] = useState(() => enter(memory.state, stop));
  const setState = useCallback(
    (next) =>
      setW((cur) => {
        const v = typeof next === 'function' ? next(cur) : next;
        memory.state = v;
        return v;
      }),
    [memory],
  );
  useEffect(() => {
    memory.state = w;
  }, []);
  const own = useRef(null);
  const play = useCallback(
    (name, a, b) => {
      if (!soundOn()) return;
      own.current ??= new LabSound();
      own.current.play(name, a, b);
    },
    [soundOn],
  );
  useEffect(() => () => own.current?.ctx?.close?.().catch?.(() => {}), []);
  const sounds = useBenchSounds(play);
  const [mission] = useState(() => ({ stop, api, onDone, play }));
  return (
    <div className="ng-mission__surface" ref={sounds.surface} {...sounds.on}>
      <MachineAtelier state={w} setState={setState} mission={mission} />
    </div>
  );
}

/**
 * The atelier's tree throws (a render, an effect): it renders nothing more and tells the engine, which gives the stop
 * its own machine (`missionGuard.js`) — never an empty stage with → asleep.
 */
export class MissionBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { broken: false };
  }
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch(error) {
    this.props.onFail?.(error);
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}

/**
 * Mounts the mission of stop `id` in `el`. `memory` is the engine's object for the lesson's run (empty on a return
 * to the lesson: the stop then opens as its own first one); `soundOn()` reads the gallery's switch; `onDone(miss)` is
 * called once, when he leaves the sealed stop; `onFail(error)` if the atelier breaks once mounted.
 */
export function mountMission(el, { stops, id, memory, soundOn, onDone, onFail }) {
  const stop = stopOf(stopsOf(stops), id);
  const api = { current: null };
  let once = false;
  const done = (miss) => {
    if (once) return;
    once = true;
    onDone(miss);
  };
  const root = createRoot(el);
  root.render(
    <MissionBoundary onFail={onFail}>
      <MissionHost stop={stop} memory={memory} soundOn={soundOn} onDone={done} api={api} />
    </MissionBoundary>,
  );
  return {
    solve: () => api.current?.solve?.(),
    // unmounted after the current render: the gallery may be disposed from inside React's own unmount
    dispose: () => setTimeout(() => root.unmount(), 0),
  };
}
