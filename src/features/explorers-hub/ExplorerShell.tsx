import { useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowLeft, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { SimulationPlaybackContext } from '../cloud-explorer/components';
import './explorers.css';

export type ExplorerUnit = {
  title: string;
  content: ReactNode;
};

const subjects = [
  { title: 'Cloud Computing', route: '/cloud-explorer', code: 'CLOUD / AI' },
  { title: 'Deep Learning', route: '/deep-learning-explorer', code: 'NEURAL SYSTEMS' },
  { title: 'Big Data', route: '/big-data-explorer', code: 'DISTRIBUTED DATA' },
  { title: 'Natural Language Processing', route: '/nlp-explorer', code: 'LANGUAGE SYSTEMS' },
];

export default function ExplorerShell({ subject, route, units }: {
  subject: string;
  route: string;
  units: ExplorerUnit[];
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedUnit = Number(searchParams.get('unit')) - 1;
  const initialUnit = requestedUnit >= 0 && requestedUnit < units.length ? requestedUnit : 0;
  const [activeUnit, setActiveUnit] = useState(initialUnit);
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [step, setStep] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const active = units[activeUnit];

  const selectUnit = (index: number) => {
    setActiveUnit(index);
    setSearchParams({ unit: String(index + 1) });
  };
  const reset = () => {
    setPlaying(false);
    setStep(0);
    setResetKey(value => value + 1);
    setSearchParams({ unit: String(activeUnit + 1) });
  };
  const cycleSpeed = () => setSpeed(current => current === 1 ? 1.5 : current === 1.5 ? 2 : 1);

  return (
    <main className="explorer-shell">
      <header className="explorer-toolbar">
        <div className="explorer-toolbar-top">
          <div className="explorer-location"><Link to="/explorers">Explorers</Link><span>/</span><strong>{subject}</strong></div>
          <div className="subject-switcher" aria-label="Choose an explorer">
            {subjects.map(item => <Link key={item.route} to={item.route} className={route === item.route ? 'subject-active' : ''}>
              <span>{item.code}</span>{item.title}
            </Link>)}
          </div>
        </div>
        <div className="explorer-toolbar-bottom">
          <div className="unit-pills" role="tablist" aria-label="Learning units">
            {units.map((unit, index) => (
              <motion.button key={unit.title} className={`unit-pill ${activeUnit === index ? 'unit-pill-active' : ''}`}
                onClick={() => selectUnit(index)} whileTap={{ scale: .97 }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                role="tab" aria-selected={activeUnit === index}>
                {activeUnit === index && <motion.span className="unit-pill-indicator" layoutId={`${route}-unit-indicator`} transition={{ type: 'spring', stiffness: 320, damping: 28 }} />}
                <span>Unit {['I', 'II', 'III', 'IV', 'V'][index]}</span>
              </motion.button>
            ))}
          </div>
          <span className="unit-current-label">{active.title}</span>
        </div>
      </header>

      <SimulationPlaybackContext.Provider value={{ playing, speed, step }}>
        <section className="explorer-canvas" key={`${activeUnit}-${resetKey}`} aria-label={`${subject} interactive workspace`}>
          {active.content}
        </section>
      </SimulationPlaybackContext.Provider>

      <footer className="simulation-dock">
        <div className="dock-controls">
          <motion.button className="dock-play" aria-label={playing ? 'Pause simulations' : 'Play simulations'}
            onClick={() => setPlaying(value => !value)} whileTap={{ scale: .93 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
            {playing ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
          </motion.button>
          <button className="dock-button" aria-label="Step packet" onClick={() => { setStep(value => value + 1); setPlaying(true); }}><SkipForward size={14} /><span>Step</span></button>
          <button className="dock-button" aria-label="Reset simulation" onClick={reset}><RotateCcw size={13} /><span>Reset</span></button>
          <button className="speed-button" onClick={cycleSpeed} aria-label={`Playback speed ${speed} times`}>
            {speed}× <ArrowDown size={11} />
          </button>
        </div>
        <div className="dock-log" aria-live="polite">
          <span className={`dock-live ${playing ? 'is-playing' : ''}`} />
          <span className="dock-log-title">{active.title}</span>
          <span className="dock-log-divider">/</span>
          <code>{step ? `TRACE ${String(step).padStart(3, '0')} · packet advanced to next hop` : playing ? 'SIMULATION READY · drag a node or trigger a packet' : 'PAUSED · adjust a control or step through the flow'}</code>
        </div>
        <Link className="dock-hub-link" to="/explorers"><ArrowLeft size={13} /> All labs</Link>
      </footer>
    </main>
  );
}
