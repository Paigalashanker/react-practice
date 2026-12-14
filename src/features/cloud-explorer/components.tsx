import { createContext, useContext, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Activity, Check, LockKeyhole, Play, RotateCcw } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import './cloud-explorer.css';

export type SimulationPlayback = {
  playing: boolean;
  speed: number;
  step: number;
};

export const SimulationPlaybackContext = createContext<SimulationPlayback | null>(null);

export type Concept = {
  title: string;
  description: string;
  content: ReactNode;
};

export function UnitWorkspace({ number, title, summary, concepts }: {
  number: string;
  title: string;
  summary: string;
  concepts: Concept[];
}) {
  const [searchParams] = useSearchParams();
  const requestedConcept = Number(searchParams.get('concept')) - 1;
  const initialConcept = requestedConcept >= 0 && requestedConcept < concepts.length ? requestedConcept : 0;
  const [active, setActive] = useState(initialConcept);
  const selected = concepts[active];

  return (
    <section className="unit-workspace">
      <div className="unit-heading">
        <div className="unit-number">UNIT {number}</div>
        <div><h2>{title}</h2><p>{summary}</p></div>
      </div>
      <div className="concept-tabs" role="tablist" aria-label={`${title} concepts`}>
        {concepts.map((concept, index) => (
          <button
            className={`concept-tab ${active === index ? 'is-active' : ''}`}
            key={concept.title}
            id={`concept-tab-${number}-${index}`}
            role="tab"
            aria-selected={active === index}
            aria-controls={`concept-panel-${number}`}
            onClick={() => setActive(index)}
          >
            <span className="concept-index">{String(index + 1).padStart(2, '0')}</span>
            <span>{concept.title}</span>
          </button>
        ))}
      </div>
      <motion.div
        className="concept-panel"
        key={`${number}-${active}`}
        role="tabpanel"
        id={`concept-panel-${number}`}
        aria-labelledby={`concept-tab-${number}-${active}`}
        initial={{ opacity: 0, y: 7 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}
      >
        <div className="concept-intro">
          <div className="concept-kicker"><Activity size={13} /> INTERACTIVE SIMULATION</div>
          <h3>{selected.title}</h3>
          <p>{selected.description}</p>
        </div>
        {selected.content}
      </motion.div>
    </section>
  );
}

export function PacketPath({ stops, running = true, tone = 'violet', labels = true }: {
  stops: string[];
  running?: boolean;
  tone?: string;
  labels?: boolean;
}) {
  const playback = useContext(SimulationPlaybackContext);
  const count = Math.max(stops.length, 2);
  const start = 46;
  const end = 754;
  const step = (end - start) / (count - 1);
  const points = stops.map((_, index) => `${start + index * step},68`).join(' ');
  const x = stops.map((_, index) => start + index * step);
  const isRunning = running && (playback?.playing ?? true);
  const duration = 2.8 / (playback?.speed ?? 1);

  return (
    <div className={`packet-path packet-${tone}`}>
      <svg viewBox="0 0 800 124" role="img" aria-label={`Packet route: ${stops.join(' to ')}`}>
        <line x1={start} y1="68" x2={end} y2="68" className="packet-track" />
        <polyline points={points} className="packet-route" />
        {stops.map((stop, index) => (
          <g key={`${stop}-${index}`}>
            <circle cx={x[index]} cy="68" r="13" className="route-node-halo" />
            <circle cx={x[index]} cy="68" r="5" className="route-node" />
            {labels && <text x={x[index]} y="105" textAnchor="middle" className="route-label">{stop}</text>}
          </g>
        ))}
        {isRunning && (
          <>
            <motion.circle key={`packet-${playback?.step ?? 0}`} r="5" className="route-packet" animate={{ cx: x, cy: x.map(() => 68) }}
              transition={{ type: 'tween', duration, repeat: Infinity, ease: 'linear', times: x.map((_, i) => i / (x.length - 1)) }} />
            <motion.circle key={`packet-core-${playback?.step ?? 0}`} r="2" className="route-packet-core" animate={{ cx: x, cy: x.map(() => 68) }}
              transition={{ type: 'tween', duration, repeat: Infinity, ease: 'linear', times: x.map((_, i) => i / (x.length - 1)) }} />
          </>
        )}
      </svg>
    </div>
  );
}

export function ActionButton({ children = 'Run simulation', onClick, secondary = false, icon = true }: {
  children?: ReactNode;
  onClick: () => void;
  secondary?: boolean;
  icon?: boolean;
}) {
  return <button className={`action-button ${secondary ? 'secondary' : ''}`} onClick={onClick}>
    {icon && <Play size={14} fill="currentColor" />} {children}
  </button>;
}

export function ChoiceGroup<T extends string>({ value, options, onChange, label }: {
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  label?: string;
}) {
  return <div className="choice-group" role="group" aria-label={label}>
    {options.map(option => <button key={option} className={value === option ? 'chosen' : ''}
      aria-pressed={value === option} onClick={() => onChange(option)}>{option}</button>)}
  </div>;
}

export function RangeControl({ label, value, min, max, step = 1, unit = '', onChange, leftHint, rightHint }: {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
  leftHint?: string;
  rightHint?: string;
  step?: number;
}) {
  return <label className="range-control">
    <span className="range-heading"><span>{label}</span><strong>{value.toLocaleString()}{unit}</strong></span>
    <input type="range" min={min} max={max} step={step} value={value}
      onChange={event => onChange(Number(event.target.value))} />
    {(leftHint || rightHint) && <span className="range-hints"><span>{leftHint}</span><span>{rightHint}</span></span>}
  </label>;
}

export function Toggle({ label, checked, onChange, detail }: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  detail?: string;
}) {
  return <button className="toggle-row" role="switch" aria-checked={checked} onClick={() => onChange(!checked)}>
    <span className={`toggle-track ${checked ? 'on' : ''}`}><span /></span>
    <span className="toggle-copy"><strong>{label}</strong>{detail && <small>{detail}</small>}</span>
    <span className={`toggle-state ${checked ? 'enabled' : ''}`}>{checked ? 'ON' : 'OFF'}</span>
  </button>;
}

export function SimCard({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return <div className={`sim-card ${className}`}>{title && <div className="sim-card-title">{title}</div>}{children}</div>;
}

export function DiagramNode({ icon, title, subtitle, active = false, status }: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  active?: boolean;
  status?: string;
}) {
  return <motion.div layout className={`diagram-node ${active ? 'node-active' : ''}`}>
    {icon && <span className="diagram-icon">{icon}</span>}
    <strong>{title}</strong>
    {subtitle && <small>{subtitle}</small>}
    {status && <span className="node-status">{status}</span>}
  </motion.div>;
}

export function Metric({ label, value, unit, trend, good }: {
  label: string;
  value: string | number;
  unit?: string;
  trend?: string;
  good?: boolean;
}) {
  return <div className="metric-card"><span>{label}</span><strong>{value}<small>{unit}</small></strong>
    {trend && <em className={good ? 'metric-good' : ''}>{trend}</em>}</div>;
}

export function StatusLine({ children, good = true }: { children: ReactNode; good?: boolean }) {
  return <div className={`status-line ${good ? 'status-good' : 'status-bad'}`}>
    <span className="status-dot" />{children}
  </div>;
}

export function PacketLog({ entries }: { entries: string[] }) {
  return <div className="packet-log" aria-live="polite">
    <div className="log-heading"><span><span className="live-dot" /> PACKET INSPECTOR</span><span>LIVE TRACE</span></div>
    {entries.map((entry, index) => <div className="log-entry" key={`${entry}-${index}`}>
      <span>{`0${index + 1}`}</span><code>{entry}</code><Check size={12} />
    </div>)}
  </div>;
}

export function Inspector({ children }: { children: ReactNode }) {
  return <div className="inspector"><div className="inspector-head"><LockKeyhole size={14} /> CONFIGURATION</div>{children}</div>;
}

export function ResetButton({ onClick }: { onClick: () => void }) {
  return <button className="reset-button" onClick={onClick}><RotateCcw size={12} /> Reset</button>;
}

export function usePulse() {
  const [pulse, setPulse] = useState(0);
  return { pulse, run: () => setPulse(value => value + 1) };
}
