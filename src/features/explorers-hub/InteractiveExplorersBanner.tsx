import { motion } from 'framer-motion';
import Marquee, { type MarqueeProps } from 'react-fast-marquee';
import type { ComponentType } from 'react';
import { ArrowRight, Atom, Boxes, BrainCircuit, Cloud, Database, Network, ScanText, ShieldCheck, TextSearch } from 'lucide-react';
import { Link } from 'react-router-dom';
import './explorers.css';

const MarqueeComponent = (Marquee as unknown as { default?: ComponentType<MarqueeProps> }).default ?? Marquee;

const previews = [
  { title: 'Kubernetes Auto-Scaler', subject: 'CLOUD SYSTEMS', route: '/cloud-explorer?unit=4&concept=2', icon: Boxes, kind: 'pods', accent: 'blue' },
  { title: 'CNN Sliding Kernel', subject: 'DEEP LEARNING', route: '/deep-learning-explorer?unit=4&concept=1', icon: BrainCircuit, kind: 'kernel', accent: 'amber' },
  { title: 'HDFS 3× Replication', subject: 'BIG DATA', route: '/big-data-explorer?unit=2&concept=1', icon: Database, kind: 'replicas', accent: 'green' },
  { title: 'LSTM Gate Highway', subject: 'DEEP LEARNING', route: '/deep-learning-explorer?unit=5&concept=2', icon: Network, kind: 'gates', accent: 'blue' },
  { title: 'IAM Zero-Trust Gate', subject: 'CLOUD SECURITY', route: '/cloud-explorer?unit=5&concept=1', icon: ShieldCheck, kind: 'gate', accent: 'green' },
  { title: 'Spark In-Memory DAG', subject: 'BIG DATA', route: '/big-data-explorer?unit=3&concept=1', icon: Atom, kind: 'dag', accent: 'amber' },
  { title: 'Live Text Tokenizer & NER Tagger', subject: 'NATURAL LANGUAGE', route: '/nlp-explorer?unit=1&concept=1', icon: ScanText, kind: 'gate', accent: 'green' },
  { title: 'Transformer Self-Attention Beams', subject: 'NLP TRANSFORMERS', route: '/nlp-explorer?unit=4&concept=1', icon: TextSearch, kind: 'gates', accent: 'blue' },
];

function MiniSignal({ kind }: { kind: string }) {
  return <svg className={`mini-signal signal-${kind}`} viewBox="0 0 220 54" aria-hidden="true">
    <path d="M5 28 H215" className="signal-track" />
    {kind === 'kernel' ? <g>{Array.from({ length: 12 }, (_, i) => <rect key={i} x={24 + i % 4 * 13} y={7 + Math.floor(i / 4) * 13} width="9" height="9" rx="1" className={i % 3 ? 'signal-cell' : 'signal-cell signal-cell-active'} />)}<rect x="34" y="17" width="21" height="21" rx="2" className="signal-window" /></g> :
      kind === 'replicas' ? <g><path d="M40 28 L100 10 M40 28 L100 28 M40 28 L100 46 M100 10 L175 28 M100 28 L175 28 M100 46 L175 28" className="signal-edge" /><circle cx="40" cy="28" r="6" className="signal-node" /><circle cx="100" cy="10" r="6" className="signal-node" /><circle cx="100" cy="28" r="6" className="signal-node" /><circle cx="100" cy="46" r="6" className="signal-node" /><circle cx="175" cy="28" r="6" className="signal-node" /></g> :
        kind === 'pods' ? <g>{[55, 88, 121, 154].map((x, i) => <rect key={x} x={x} y={17 - (i % 2) * 4} width="22" height="22" rx="4" className="signal-pod" />)}</g> :
        kind === 'gates' ? <g><path d="M30 28 H190" className="signal-edge" /><path d="M72 12 V44 M122 12 V44" className="signal-gate" /><circle cx="47" cy="28" r="5" className="signal-node" /><circle cx="154" cy="28" r="5" className="signal-node" /></g> :
        kind === 'gate' ? <g><rect x="91" y="9" width="38" height="38" rx="7" className="signal-gate-box" /><path d="M20 28 H89 M131 28 H200" className="signal-edge" /><path d="M20 28 H200" className="signal-dash" /></g> :
        <g><path d="M30 28 L82 12 L132 42 L187 20 M30 28 L82 42 L132 12 L187 20" className="signal-edge" />{[[30,28],[82,12],[82,42],[132,12],[132,42],[187,20]].map(([x,y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="5" className="signal-node" />)}</g>}
    <motion.circle r="4" className="signal-packet" animate={{ cx: [12, 208] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }} />
  </svg>;
}

export default function InteractiveExplorersBanner() {
  return <section className="interactive-banner">
    <div className="banner-heading">
      <div><span className="section-eyebrow"><span /> INTERACTIVE FIELD NOTES</span><h2>Live systems, in motion.</h2><p>Take a closer look at the ideas inside our learning labs.</p></div>
      <Link to="/explorers" className="launch-labs">Launch Interactive Labs <span>(/explorers)</span><ArrowRight size={15} /></Link>
    </div>
    <div className="marquee-frame">
      <MarqueeComponent speed={38} pauseOnHover gradient gradientColor="#FAF9F6" gradientWidth={48}>
        {previews.map(({ title, subject, route, icon: Icon, kind, accent }) => (
          <motion.div key={title} className={`preview-wrap preview-${accent}`}
            onPointerMove={event => {
              const rect = event.currentTarget.getBoundingClientRect();
              event.currentTarget.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
              event.currentTarget.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
            }}
            whileHover={{ y: -3 }} whileTap={{ scale: .985 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
            <Link to={route} className="preview-card">
              <div className="preview-top"><span className="preview-subject"><Icon size={12} /> {subject}</span><ArrowRight size={14} /></div>
              <MiniSignal kind={kind} />
              <div className="preview-bottom"><strong>{title}</strong><span>Open simulation <ArrowRight size={11} /></span></div>
            </Link>
          </motion.div>
        ))}
      </MarqueeComponent>
    </div>
    <div className="banner-caption"><Cloud size={13} /> Packet paths, model layers, and distributed data — each one is yours to explore.</div>
  </section>;
}
