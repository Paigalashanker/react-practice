import { motion } from 'framer-motion';
import { Braces, Sparkles } from 'lucide-react';
import type { ReactNode } from 'react';

export const SAMPLE_SENTENCES = [
  'Ananya ordered masala dosa in Vijayawada before her exam.',
  'Ravi is reading a fascinating book about space.',
  'The students built a language model at JNTUA yesterday.',
];

export function SentenceSandbox({ value, onChange, label = 'Try your own sentence' }: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
}) {
  return <div className="nlp-sandbox">
    <label className="nlp-field-label" htmlFor="nlp-sentence-input">{label}</label>
    <textarea id="nlp-sentence-input" value={value} onChange={event => onChange(event.target.value)} rows={2} />
    <div className="nlp-presets" aria-label="Sample sentences">
      {SAMPLE_SENTENCES.map((sentence, index) => <button key={sentence} onClick={() => onChange(sentence)}>
        <span>{index + 1}</span>{sentence}
      </button>)}
    </div>
  </div>;
}

export function FormulaDrawer({ title = 'Peek under the hood', children }: { title?: string; children: ReactNode }) {
  return <details className="nlp-formula">
    <summary><Braces size={13} /> {title}</summary>
    <div className="nlp-formula-content">{children}</div>
  </details>;
}

export function TokenChips({ tokens, selected = '', onSelect, entityLabels = false }: {
  tokens: string[];
  selected?: string;
  onSelect?: (token: string, index: number) => void;
  entityLabels?: boolean;
}) {
  return <div className="nlp-token-row">
    {tokens.map((token, index) => {
      const label = entityLabels ? entityFor(token) : '';
      const className = `nlp-token ${selected === token ? 'nlp-token-selected' : ''} ${label ? `entity-${label.toLowerCase()}` : ''}`;
      return onSelect
        ? <button className={className} key={`${token}-${index}`} onClick={() => onSelect(token, index)}>
          {token}{label && <small>{label}</small>}
        </button>
        : <span className={className} key={`${token}-${index}`}>{token}{label && <small>{label}</small>}</span>;
    })}
  </div>;
}

export function StageFlow({ stages, active, tone = 'blue' }: { stages: string[]; active: number; tone?: string }) {
  return <div className={`nlp-stage-flow tone-${tone}`} aria-label="Processing stages">
    {stages.map((stage, index) => <div className="nlp-stage-item" key={stage}>
      <motion.div className={`nlp-stage-node ${index <= active ? 'stage-active' : ''}`}
        animate={{ scale: index === active ? 1.035 : 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }}>
        <span>{String(index + 1).padStart(2, '0')}</span><strong>{stage}</strong>
      </motion.div>
      {index < stages.length - 1 && <span className="nlp-stage-arrow" aria-hidden="true">→</span>}
    </div>)}
  </div>;
}

export function Meter({ label, value, caption }: { label: string; value: number; caption: string }) {
  return <div className="nlp-meter">
    <div className="nlp-meter-heading"><span>{label}</span><strong className="tabular">{Math.round(value)}%</strong></div>
    <div className="nlp-meter-track"><motion.span animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      transition={{ type: 'spring', stiffness: 320, damping: 28 }} /></div>
    <small>{caption}</small>
  </div>;
}

export function QuickInsight({ children }: { children: ReactNode }) {
  return <div className="nlp-insight"><Sparkles size={14} /><p>{children}</p></div>;
}

export function ProbabilityBars({ items, title = 'Next-word guesses' }: {
  items: Array<{ label: string; value: number }>;
  title?: string;
}) {
  return <div className="nlp-probabilities">
    <strong>{title}</strong>
    {items.map(item => <div className="nlp-probability" key={item.label}>
      <span>{item.label}</span><div><motion.i animate={{ width: `${item.value}%` }}
        transition={{ type: 'spring', stiffness: 320, damping: 28 }} /></div><b className="tabular">{item.value}%</b>
    </div>)}
  </div>;
}

export function entityFor(token: string) {
  const word = token.replace(/[.,!?]/g, '').toLowerCase();
  if (['ananya', 'ravi', 'jntua'].includes(word)) return word === 'jntua' ? 'ORG' : 'PERSON';
  if (['vijayawada', 'india', 'delhi'].includes(word)) return 'LOCATION';
  if (['yesterday', 'today', 'monday'].includes(word)) return 'DATE';
  return '';
}
