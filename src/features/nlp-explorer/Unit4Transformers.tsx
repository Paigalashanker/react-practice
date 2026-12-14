import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowLeftRight, BrainCircuit, Eye } from 'lucide-react';
import { ActionButton, SimCard, UnitWorkspace } from '../cloud-explorer/components';
import { FormulaDrawer, SentenceSandbox, TokenChips } from './NLPCommon';

const ATTENTION_START = "The animal didn't cross the street because it was too tired.";

function AttentionVisualizer() {
  const [sentence, setSentence] = useState(ATTENTION_START);
  const [target, setTarget] = useState('it');
  const words = sentence.trim().split(/\s+/).filter(Boolean);
  const targetIndex = Math.max(0, words.findIndex(word => word.replace(/[.,!?]/g, '').toLowerCase() === target.toLowerCase()));
  const clue = sentence.toLowerCase().includes('wide') ? 'street' : 'animal';
  const weights = useMemo(() => words.map((word, index) => {
    const plain = word.toLowerCase().replace(/[.,!?]/g, '');
    if (plain === target.toLowerCase()) return 0;
    if (plain === clue) return .96;
    if (['the', 'was', 'because', 'did', 'not'].includes(plain)) return .12;
    if (plain === 'tired' || plain === 'wide') return .46;
    return .24;
  }), [clue, target, words]);
  const xs = words.map((_, index) => 28 + index * (644 / Math.max(1, words.length - 1)));
  const targetX = xs[targetIndex] ?? 28;
  return <div className="nlp-lab-grid">
    <SimCard title="Select a word and follow its attention">
      <SentenceSandbox value={sentence} onChange={value => { setSentence(value); setTarget('it'); }} />
      <div className="nlp-word-presets">
        <button onClick={() => { setSentence(ATTENTION_START); setTarget('it'); }}>Use “too tired” example</button>
        <button onClick={() => { setSentence(ATTENTION_START.replace('tired', 'wide')); setTarget('it'); }}>Swap tired → wide</button>
      </div>
      <div className="nlp-attention-sentence" aria-label="Select a token to inspect">
        {words.map((word, index) => <button key={`${word}-${index}`} className={index === targetIndex ? 'attention-target' : ''} onClick={() => setTarget(word.replace(/[.,!?]/g, ''))}>
          {word}<small>{index === targetIndex ? 'QUERY' : `${Math.round((weights[index] ?? 0) * 100)}%`}</small>
        </button>)}
      </div>
      <FormulaDrawer title="Peek under the hood · attention softmax">
        <code>Attention(Q, K, V) = softmax(QKᵀ / √dₖ) V · softmax turns scores into weights that add to 1.</code>
      </FormulaDrawer>
    </SimCard>
    <SimCard title={`What does “${target}” look at?`}>
      <div className="nlp-attention-map">
        <svg viewBox="0 0 700 190" role="img" aria-label={`Attention from ${target} to words in the sentence`}>
          {words.map((word, index) => index !== targetIndex && <motion.path key={`beam-${index}`}
            d={`M${targetX},35 Q${(targetX + xs[index]) / 2},${55 + (index % 2) * 14} ${xs[index]},145`}
            stroke={word.toLowerCase().replace(/[.,!?]/g, '') === clue ? '#D97706' : '#2563EB'}
            strokeWidth={1 + (weights[index] ?? 0) * 4} opacity={.13 + (weights[index] ?? 0) * .78}
            fill="none" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }} />)}
          {words.map((word, index) => <g key={`point-${index}`}>
            <circle cx={xs[index]} cy={index === targetIndex ? 35 : 145} r={index === targetIndex ? 11 : 7}
              fill={index === targetIndex ? '#D97706' : word.toLowerCase().replace(/[.,!?]/g, '') === clue ? '#FDE7C0' : '#EFF4FC'}
              stroke={index === targetIndex ? '#B45309' : '#9CB5E1'} />
            <text x={xs[index]} y={index === targetIndex ? 18 : 170} textAnchor="middle" fill="#52525B" fontSize="10">{word.replace(/[.,!?]/g, '')}</text>
          </g>)}
        </svg>
      </div>
      <div className="nlp-attention-verdict"><span>STRONGEST CLUE</span><strong>{clue}</strong><small>{sentence.toLowerCase().includes('wide') ? '“wide” describes the street, so “it” points to the street.' : '“tired” describes the animal, so “it” points back to the animal.'}</small></div>
    </SimCard>
  </div>;
}

function EncoderDecoderFlow() {
  const [maskRevealed, setMaskRevealed] = useState(false);
  const [generated, setGenerated] = useState(1);
  const bertTokens = ['JNTUA', 'students', 'love', maskRevealed ? 'interactive' : '[MASK]', 'labs'];
  const gptTokens = ['JNTUA', 'students', 'love', 'interactive', 'labs'];
  return <div className="nlp-lab-grid">
    <SimCard title="BERT · read both sides to fill a gap">
      <div className="nlp-bert-sentence"><TokenChips tokens={bertTokens} selected={maskRevealed ? 'interactive' : '[MASK]'} /></div>
      <div className="nlp-context-arrows"><span>left context</span><ArrowLeftRight size={20} /><span>right context</span></div>
      <div className="nlp-flow-steps"><span>Read left</span><b>↔</b><span>Read right</span><b>→</b><span>Fill the mask</span></div>
      <ActionButton onClick={() => setMaskRevealed(value => !value)}>{maskRevealed ? 'Hide the prediction' : 'Predict masked word'}</ActionButton>
      <div className="nlp-callout"><Eye size={15} /><p>BERT uses context on both sides of a masked word to learn what fits.</p></div>
    </SimCard>
    <SimCard title="GPT · generate one token at a time">
      <div className="nlp-gpt-sentence">
        {gptTokens.map((token, index) => <span className={index < generated ? 'token-visible' : 'token-future'} key={token}>{index < generated ? token : '···'}</span>)}
      </div>
      <div className="nlp-causal-mask"><span>Past tokens</span><ArrowDown size={15} /><span>Next token can only look left</span></div>
      <div className="nlp-gpt-timeline">{gptTokens.map((token, index) => <i className={index < generated ? 'generated' : ''} key={`${token}-${index}`} />)}</div>
      <ActionButton onClick={() => setGenerated(value => value >= gptTokens.length ? 1 : value + 1)}>
        {generated >= gptTokens.length ? 'Start a new sentence' : 'Generate next token'}
      </ActionButton>
      <div className="nlp-callout"><BrainCircuit size={15} /><p>GPT predicts the next token from earlier tokens only; a causal mask blocks future words.</p></div>
    </SimCard>
  </div>;
}

export default function Unit4Transformers() {
  return <UnitWorkspace number="04" title="Deep learning & transformers"
    summary="Follow the attention links between words and compare two ways transformer models read text."
    concepts={[
      { title: 'Self-attention beams', description: 'Self-attention lets each word weigh which other words matter most for understanding it.', content: <AttentionVisualizer /> },
      { title: 'BERT encoder vs. GPT decoder', description: 'BERT fills gaps using both directions; GPT predicts one next token from the left.', content: <EncoderDecoderFlow /> },
    ]} />;
}
